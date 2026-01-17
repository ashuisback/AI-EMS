"""
AI Decision Engine
Makes intelligent decisions on storage dispatch, hydrogen systems, and grid interaction.
Returns structured dispatch data with automatic battery selection.
"""
from typing import Dict, List
from datetime import datetime
import numpy as np


class DecisionEngine:
    """AI-driven decision making for energy management with intelligent battery selection."""
    
    def __init__(self):
        # System parameters
        self.li_ion_capacity_kwh = 200  # Li-ion battery (fast response, short duration)
        self.flow_battery_capacity_kwh = 500  # Flow battery (long duration)
        self.li_ion_max_power_kw = 50  # Max charge/discharge rate
        self.flow_battery_max_power_kw = 80  # Max charge/discharge rate
        self.electrolyzer_max_kw = 100
        self.fuel_cell_max_kw = 80
        self.grid_import_max_kw = 150
        self.grid_export_max_kw = 150
        
        # SOC limits
        self.min_soc = 0.1  # Minimum SOC to prevent deep discharge
        self.max_soc = 0.95  # Maximum SOC to prevent overcharge
    
    def calculate_net_renewable(self, solar: float, wind: float, load: float) -> float:
        """Calculate net renewable generation (positive = surplus, negative = deficit)."""
        return (solar + wind) - load
    
    def choose_battery_for_charge(
        self,
        net_surplus: float,
        li_ion_soc: float,
        flow_battery_soc: float
    ) -> Dict:
        """
        Intelligently choose which battery to charge.
        Prefers Li-ion for fast response, flow battery for long duration.
        """
        li_ion_available_capacity = (self.max_soc - li_ion_soc) * self.li_ion_capacity_kwh
        flow_battery_available_capacity = (self.max_soc - flow_battery_soc) * self.flow_battery_capacity_kwh
        
        # Decision logic:
        # 1. If small surplus (< 30 kW) or Li-ion has space and is not too full -> use Li-ion (fast response)
        # 2. If large surplus (> 50 kW) and Li-ion is > 80% full -> use flow battery (long duration)
        # 3. If Li-ion is full -> use flow battery
        # 4. If both are full -> return IDLE
        
        if li_ion_soc >= self.max_soc and flow_battery_soc >= self.max_soc:
            return {"battery": None, "reason": "Both batteries are full"}
        
        if li_ion_soc >= self.max_soc:
            # Li-ion is full, use flow battery
            charge_power = min(net_surplus * 0.8, self.flow_battery_max_power_kw, flow_battery_available_capacity)
            return {
                "battery": "flow_battery",
                "power_kw": round(charge_power, 2),
                "reason": "Li-ion battery is full, charging flow battery for long-duration storage"
            }
        
        if flow_battery_soc >= self.max_soc:
            # Flow battery is full, use Li-ion
            charge_power = min(net_surplus * 0.8, self.li_ion_max_power_kw, li_ion_available_capacity)
            return {
                "battery": "li_ion",
                "power_kw": round(charge_power, 2),
                "reason": "Flow battery is full, charging Li-ion battery for fast response"
            }
        
        # Both have space - choose based on surplus size and current SOC
        if net_surplus < 30 or li_ion_soc < 0.7:
            # Small surplus or Li-ion not too full -> prefer Li-ion (fast response)
            charge_power = min(net_surplus * 0.7, self.li_ion_max_power_kw, li_ion_available_capacity)
            return {
                "battery": "li_ion",
                "power_kw": round(charge_power, 2),
                "reason": "Charging Li-ion battery for fast response capability"
            }
        elif net_surplus > 50 and li_ion_soc > 0.8:
            # Large surplus and Li-ion getting full -> use flow battery (long duration)
            charge_power = min(net_surplus * 0.7, self.flow_battery_max_power_kw, flow_battery_available_capacity)
            return {
                "battery": "flow_battery",
                "power_kw": round(charge_power, 2),
                "reason": "Charging flow battery for long-duration energy storage"
            }
        else:
            # Default: use Li-ion for fast response
            charge_power = min(net_surplus * 0.7, self.li_ion_max_power_kw, li_ion_available_capacity)
            return {
                "battery": "li_ion",
                "power_kw": round(charge_power, 2),
                "reason": "Charging Li-ion battery for fast response capability"
            }
    
    def choose_battery_for_discharge(
        self,
        deficit: float,
        li_ion_soc: float,
        flow_battery_soc: float
    ) -> Dict:
        """
        Intelligently choose which battery to discharge.
        Prefers Li-ion for fast response, flow battery for long duration needs.
        """
        li_ion_available_energy = (li_ion_soc - self.min_soc) * self.li_ion_capacity_kwh
        flow_battery_available_energy = (flow_battery_soc - self.min_soc) * self.flow_battery_capacity_kwh
        
        # Decision logic:
        # 1. If small deficit (< 30 kW) and Li-ion has energy -> use Li-ion (fast response)
        # 2. If large deficit (> 50 kW) or long duration expected -> prefer flow battery (long duration)
        # 3. If Li-ion is low (< 20%) -> use flow battery
        # 4. If both are low -> return None (use grid/hydrogen)
        
        if li_ion_soc <= self.min_soc and flow_battery_soc <= self.min_soc:
            return {"battery": None, "reason": "Both batteries are at minimum SOC"}
        
        if li_ion_soc <= self.min_soc:
            # Li-ion is low, use flow battery
            discharge_power = min(deficit * 0.8, self.flow_battery_max_power_kw, flow_battery_available_energy)
            return {
                "battery": "flow_battery",
                "power_kw": round(discharge_power, 2),
                "reason": "Li-ion battery is low, discharging flow battery for long-duration supply"
            }
        
        if flow_battery_soc <= self.min_soc:
            # Flow battery is low, use Li-ion
            discharge_power = min(deficit * 0.8, self.li_ion_max_power_kw, li_ion_available_energy)
            return {
                "battery": "li_ion",
                "power_kw": round(discharge_power, 2),
                "reason": "Flow battery is low, discharging Li-ion battery for fast response"
            }
        
        # Both have energy - choose based on deficit size
        if deficit < 30 and li_ion_soc > 0.2:
            # Small deficit -> use Li-ion (fast response)
            discharge_power = min(deficit * 0.9, self.li_ion_max_power_kw, li_ion_available_energy)
            return {
                "battery": "li_ion",
                "power_kw": round(discharge_power, 2),
                "reason": "Discharging Li-ion battery for fast response to small deficit"
            }
        elif deficit > 50 or (deficit > 30 and flow_battery_soc > 0.5):
            # Large deficit or flow battery has good charge -> use flow battery (long duration)
            discharge_power = min(deficit * 0.8, self.flow_battery_max_power_kw, flow_battery_available_energy)
            return {
                "battery": "flow_battery",
                "power_kw": round(discharge_power, 2),
                "reason": "Discharging flow battery for long-duration energy supply"
            }
        else:
            # Default: use Li-ion for fast response
            discharge_power = min(deficit * 0.8, self.li_ion_max_power_kw, li_ion_available_energy)
            return {
                "battery": "li_ion",
                "power_kw": round(discharge_power, 2),
                "reason": "Discharging Li-ion battery for fast response"
            }
    
    def make_structured_decision(
        self,
        solar: float,
        wind: float,
        load: float,
        li_ion_soc: float,
        flow_battery_soc: float,
        hydrogen_storage_kg: float
    ) -> Dict:
        """
        Make a structured decision with proper prioritization:
        Surplus: Li-ion → Flow → Electrolyzer → Grid
        Deficit: Flow → Li-ion → Fuel Cell → Grid
        Returns dispatch data in the required format.
        """
        net_renewable = self.calculate_net_renewable(solar, wind, load)
        
        # Initialize dispatch structure with all assets
        dispatch = {
            "li_ion_battery": {"action": "IDLE", "power_kw": 0},
            "flow_battery": {"action": "IDLE", "power_kw": 0},
            "electrolyzer": {"action": "OFF", "power_kw": 0},
            "fuel_cell": {"action": "OFF", "power_kw": 0},
            "grid": {"action": "IDLE", "power_kw": 0},
            "reason": ""
        }
        
        # Hydrogen storage limits (assume max 100 kg)
        hydrogen_max_kg = 100
        hydrogen_min_kg = 5  # Minimum to operate fuel cell
        
        if net_renewable > 10:  # Surplus - prioritize: Li-ion → Flow → Electrolyzer → Grid
            remaining_surplus = net_renewable
            reasons = []
            
            # Step 1: Charge Li-ion battery first (fast response)
            if li_ion_soc < self.max_soc:
                li_ion_available = (self.max_soc - li_ion_soc) * self.li_ion_capacity_kwh
                li_ion_charge = min(remaining_surplus * 0.7, self.li_ion_max_power_kw, li_ion_available)
                if li_ion_charge > 5:
                    dispatch["li_ion_battery"] = {
                        "action": "CHARGE",
                        "power_kw": round(li_ion_charge, 2)
                    }
                    remaining_surplus -= li_ion_charge
                    reasons.append(f"Charging Li-ion battery ({li_ion_charge:.1f} kW) for fast response.")
            
            # Step 2: Charge Flow battery (long duration)
            if remaining_surplus > 10 and flow_battery_soc < self.max_soc:
                flow_available = (self.max_soc - flow_battery_soc) * self.flow_battery_capacity_kwh
                flow_charge = min(remaining_surplus * 0.7, self.flow_battery_max_power_kw, flow_available)
                if flow_charge > 5:
                    dispatch["flow_battery"] = {
                        "action": "CHARGE",
                        "power_kw": round(flow_charge, 2)
                    }
                    remaining_surplus -= flow_charge
                    reasons.append(f"Charging flow battery ({flow_charge:.1f} kW) for long-duration storage.")
            
            # Step 3: Run electrolyzer to produce hydrogen (if batteries sufficiently charged)
            # Only use electrolyzer if batteries are > 70% full or surplus is very large
            if remaining_surplus > 15 and (li_ion_soc > 0.7 or flow_battery_soc > 0.7 or remaining_surplus > 50):
                if hydrogen_storage_kg < hydrogen_max_kg * 0.9:  # Don't fill to 100%
                    electrolyzer_power = min(remaining_surplus * 0.8, self.electrolyzer_max_kw)
                    if electrolyzer_power > 10:
                        dispatch["electrolyzer"] = {
                            "action": "ON",
                            "power_kw": round(electrolyzer_power, 2)
                        }
                        remaining_surplus -= electrolyzer_power
                        reasons.append(f"Running electrolyzer ({electrolyzer_power:.1f} kW) to produce hydrogen for long-duration storage.")
            
            # Step 4: Export to grid if still surplus
            if remaining_surplus > 5:
                export_power = min(remaining_surplus, self.grid_export_max_kw)
                dispatch["grid"] = {
                    "action": "EXPORT",
                    "power_kw": round(export_power, 2)
                }
                reasons.append(f"Exporting {export_power:.1f} kW to grid.")
            
            # Add note about hydrogen if not using it
            if dispatch["electrolyzer"]["action"] == "OFF" and remaining_surplus < 15:
                reasons.append("Hydrogen production not needed - batteries can handle surplus.")
            
            dispatch["reason"] = " ".join(reasons) if reasons else "System balanced."
        
        elif net_renewable < -10:  # Deficit - prioritize: Flow → Li-ion → Fuel Cell → Grid
            deficit = abs(net_renewable)
            remaining_deficit = deficit
            reasons = []
            
            # Step 1: Discharge Flow battery first (long duration)
            if flow_battery_soc > self.min_soc:
                flow_available = (flow_battery_soc - self.min_soc) * self.flow_battery_capacity_kwh
                flow_discharge = min(remaining_deficit * 0.7, self.flow_battery_max_power_kw, flow_available)
                if flow_discharge > 5:
                    dispatch["flow_battery"] = {
                        "action": "DISCHARGE",
                        "power_kw": round(flow_discharge, 2)
                    }
                    remaining_deficit -= flow_discharge
                    reasons.append(f"Discharging flow battery ({flow_discharge:.1f} kW) for long-duration supply.")
            
            # Step 2: Discharge Li-ion battery (fast response for peaks)
            if remaining_deficit > 5 and li_ion_soc > self.min_soc:
                li_ion_available = (li_ion_soc - self.min_soc) * self.li_ion_capacity_kwh
                li_ion_discharge = min(remaining_deficit * 0.8, self.li_ion_max_power_kw, li_ion_available)
                if li_ion_discharge > 5:
                    dispatch["li_ion_battery"] = {
                        "action": "DISCHARGE",
                        "power_kw": round(li_ion_discharge, 2)
                    }
                    remaining_deficit -= li_ion_discharge
                    reasons.append(f"Discharging Li-ion battery ({li_ion_discharge:.1f} kW) for fast response.")
            
            # Step 3: Run fuel cell to consume hydrogen (if batteries insufficient)
            if remaining_deficit > 10 and hydrogen_storage_kg > hydrogen_min_kg:
                fuel_cell_power = min(remaining_deficit * 0.7, self.fuel_cell_max_kw)
                if fuel_cell_power > 10:
                    dispatch["fuel_cell"] = {
                        "action": "ON",
                        "power_kw": round(fuel_cell_power, 2)
                    }
                    remaining_deficit -= fuel_cell_power
                    reasons.append(f"Running fuel cell ({fuel_cell_power:.1f} kW) consuming hydrogen for power generation.")
            
            # Step 4: Import from grid as last resort
            if remaining_deficit > 5:
                import_power = min(remaining_deficit, self.grid_import_max_kw)
                dispatch["grid"] = {
                    "action": "IMPORT",
                    "power_kw": round(import_power, 2)
                }
                reasons.append(f"Importing {import_power:.1f} kW from grid.")
            
            # Add note about hydrogen if not using it
            if dispatch["fuel_cell"]["action"] == "OFF" and remaining_deficit < 10:
                reasons.append("Hydrogen power generation not needed - batteries sufficient.")
            elif dispatch["fuel_cell"]["action"] == "OFF" and hydrogen_storage_kg <= hydrogen_min_kg:
                reasons.append("Hydrogen storage too low for fuel cell operation.")
            
            dispatch["reason"] = " ".join(reasons) if reasons else "System balanced."
        
        else:  # Balanced
            dispatch["reason"] = "System balanced - renewable generation matches load demand. Hydrogen assets idle."
        
        return dispatch
    
    def get_decisions(
        self,
        solar_forecast: List[float],
        wind_forecast: List[float],
        load_forecast: List[float],
        current_li_ion_soc: float = None,
        current_flow_battery_soc: float = None,
        current_hydrogen_storage: float = None
    ) -> Dict:
        """
        Get decisions for all 24 hours with structured dispatch data.
        """
        if current_li_ion_soc is None:
            current_li_ion_soc = 0.5
        if current_flow_battery_soc is None:
            current_flow_battery_soc = 0.5
        if current_hydrogen_storage is None:
            current_hydrogen_storage = 50.0
        
        li_ion_soc = current_li_ion_soc
        flow_battery_soc = current_flow_battery_soc
        hydrogen_storage = current_hydrogen_storage
        hydrogen_max_kg = 100  # Maximum hydrogen storage capacity
        
        decisions = []
        
        for hour in range(24):
            dispatch = self.make_structured_decision(
                solar_forecast[hour],
                wind_forecast[hour],
                load_forecast[hour],
                li_ion_soc,
                flow_battery_soc,
                hydrogen_storage  # This is hydrogen_storage_kg but parameter name is hydrogen_storage
            )
            
            # Update state based on dispatch decisions
            if dispatch["li_ion_battery"]["action"] == "CHARGE":
                li_ion_soc = min(self.max_soc, li_ion_soc + (dispatch["li_ion_battery"]["power_kw"] / self.li_ion_capacity_kwh))
            elif dispatch["li_ion_battery"]["action"] == "DISCHARGE":
                li_ion_soc = max(self.min_soc, li_ion_soc - (dispatch["li_ion_battery"]["power_kw"] / self.li_ion_capacity_kwh))
            
            if dispatch["flow_battery"]["action"] == "CHARGE":
                flow_battery_soc = min(self.max_soc, flow_battery_soc + (dispatch["flow_battery"]["power_kw"] / self.flow_battery_capacity_kwh))
            elif dispatch["flow_battery"]["action"] == "DISCHARGE":
                flow_battery_soc = max(self.min_soc, flow_battery_soc - (dispatch["flow_battery"]["power_kw"] / self.flow_battery_capacity_kwh))
            
            # Update hydrogen storage based on electrolyzer (produce) and fuel cell (consume)
            # Electrolyzer: ~50 kWh per kg H2, Fuel cell: ~50 kWh per kg H2 (simplified)
            hydrogen_max_kg = 100
            if dispatch["electrolyzer"]["action"] == "ON":
                hydrogen_produced = dispatch["electrolyzer"]["power_kw"] * 0.02  # kg H2 per kW (simplified)
                hydrogen_storage = min(hydrogen_max_kg, hydrogen_storage + hydrogen_produced)
            elif dispatch["fuel_cell"]["action"] == "ON":
                hydrogen_consumed = dispatch["fuel_cell"]["power_kw"] * 0.025  # kg H2 per kW (simplified)
                hydrogen_storage = max(0, hydrogen_storage - hydrogen_consumed)
            
            # Add state to dispatch
            dispatch["hour"] = hour
            dispatch["li_ion_soc"] = round(li_ion_soc, 3)
            dispatch["flow_battery_soc"] = round(flow_battery_soc, 3)
            dispatch["hydrogen_storage_kg"] = round(hydrogen_storage, 2)
            
            decisions.append(dispatch)
        
        return {
            "decisions": decisions,
            "timestamp": datetime.now().isoformat()
        }
