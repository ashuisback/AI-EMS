"""
EMS Simulator
Simulates the real-time state of the energy management system.
"""
from datetime import datetime
from typing import Dict
import random


class EMSSimulator:
    """Simulates current system state."""
    
    def __init__(self):
        self.battery_soc = 0.5
        self.flow_battery_soc = 0.5
        self.hydrogen_storage_kg = 50
        self.current_solar_kw = 0
        self.current_wind_kw = 0
        self.current_load_kw = 0
        self.grid_import_kw = 0
        self.grid_export_kw = 0
    
    def get_current_state(self) -> Dict:
        """Get current system state."""
        current_hour = datetime.now().hour
        
        # Simulate current generation/load
        if 6 <= current_hour <= 18:
            self.current_solar_kw = 80 + random.uniform(-20, 20)
        else:
            self.current_solar_kw = 0
        
        self.current_wind_kw = 50 + random.uniform(-15, 15)
        
        if 7 <= current_hour <= 9 or 18 <= current_hour <= 21:
            self.current_load_kw = 120 + random.uniform(-20, 20)
        else:
            self.current_load_kw = 80 + random.uniform(-15, 15)
        
        # Calculate net
        net_power = (self.current_solar_kw + self.current_wind_kw) - self.current_load_kw
        
        if net_power > 0:
            self.grid_export_kw = min(net_power, 150)
            self.grid_import_kw = 0
        else:
            self.grid_import_kw = min(abs(net_power), 150)
            self.grid_export_kw = 0
        
        return {
            "timestamp": datetime.now().isoformat(),
            "battery_soc": round(self.battery_soc, 3),
            "flow_battery_soc": round(self.flow_battery_soc, 3),
            "hydrogen_storage_kg": round(self.hydrogen_storage_kg, 2),
            "current_solar_kw": round(self.current_solar_kw, 2),
            "current_wind_kw": round(self.current_wind_kw, 2),
            "current_load_kw": round(self.current_load_kw, 2),
            "net_power_kw": round(net_power, 2),
            "grid_import_kw": round(self.grid_import_kw, 2),
            "grid_export_kw": round(self.grid_export_kw, 2),
        }
    
    def update_state(self, setpoints: Dict):
        """Update system state based on control setpoints (simplified)."""
        # This would normally update based on actual system response
        # For simulation, we just update slightly
        if setpoints.get("battery_charge_kw", 0) > 0:
            self.battery_soc = min(1.0, self.battery_soc + 0.01)
        if setpoints.get("battery_discharge_kw", 0) > 0:
            self.battery_soc = max(0.0, self.battery_soc - 0.01)
