"""
Control Layer
Converts AI decisions into setpoints for physical systems.
"""
from typing import Dict, List
from datetime import datetime


class ControlEngine:
    """Converts decisions into control setpoints."""
    
    def __init__(self):
        self.control_interval_minutes = 15  # Control updates every 15 minutes
    
    def decision_to_setpoint(self, decision: Dict) -> Dict:
        """
        Convert a decision into control setpoints.
        """
        action = decision.get("action", "BALANCED")
        power_kw = decision.get("power_kw", 0)
        
        setpoints = {
            "timestamp": datetime.now().isoformat(),
            "battery_charge_kw": 0,
            "battery_discharge_kw": 0,
            "flow_battery_charge_kw": 0,
            "flow_battery_discharge_kw": 0,
            "electrolyzer_power_kw": 0,
            "fuel_cell_power_kw": 0,
            "grid_import_kw": 0,
            "grid_export_kw": 0,
        }
        
        if action == "CHARGE_BATTERY":
            setpoints["battery_charge_kw"] = power_kw
        elif action == "DISCHARGE_BATTERY":
            setpoints["battery_discharge_kw"] = power_kw
        elif action == "CHARGE_FLOW_BATTERY":
            setpoints["flow_battery_charge_kw"] = power_kw
        elif action == "DISCHARGE_FLOW_BATTERY":
            setpoints["flow_battery_discharge_kw"] = power_kw
        elif action == "RUN_ELECTROLYZER":
            setpoints["electrolyzer_power_kw"] = power_kw
        elif action == "RUN_FUEL_CELL":
            setpoints["fuel_cell_power_kw"] = power_kw
        elif action == "IMPORT_GRID":
            setpoints["grid_import_kw"] = power_kw
        elif action == "EXPORT_GRID":
            setpoints["grid_export_kw"] = power_kw
        
        return setpoints
    
    def get_current_setpoints(self, current_decision: Dict) -> Dict:
        """Get current control setpoints from decision."""
        return self.decision_to_setpoint(current_decision)
