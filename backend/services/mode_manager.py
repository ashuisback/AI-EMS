"""
Mode Manager
Manages AUTO/MANUAL mode and stores manual input values.
"""
from typing import Dict, Optional
from datetime import datetime


class ModeManager:
    """Manages system mode (AUTO/MANUAL) and manual inputs."""
    
    def __init__(self):
        self.mode = "AUTO"  # "AUTO" or "MANUAL"
        self.manual_inputs = {
            "solar_kw": 0.0,
            "wind_kw": 0.0,
            "load_kw": 0.0,
            "battery_soc": 0.5,
            "flow_battery_soc": 0.5,
            "hydrogen_storage_kg": 50.0,
            "grid_available": True,
            "market_price": 0.0,
            "timestamp": None
        }
    
    def set_mode(self, mode: str):
        """Set system mode (AUTO or MANUAL)."""
        if mode.upper() in ["AUTO", "MANUAL"]:
            self.mode = mode.upper()
            return True
        return False
    
    def get_mode(self) -> str:
        """Get current system mode."""
        return self.mode
    
    def set_manual_inputs(self, inputs: Dict):
        """Set manual input values."""
        # Update only provided fields
        for key, value in inputs.items():
            if key in self.manual_inputs:
                self.manual_inputs[key] = value
        
        self.manual_inputs["timestamp"] = datetime.now().isoformat()
    
    def get_manual_inputs(self) -> Dict:
        """Get current manual input values."""
        return self.manual_inputs.copy()
    
    def is_manual_mode(self) -> bool:
        """Check if system is in manual mode."""
        return self.mode == "MANUAL"
    
    def get_current_values(self) -> Dict:
        """Get current values based on mode."""
        if self.is_manual_mode():
            return {
                "solar_kw": self.manual_inputs["solar_kw"],
                "wind_kw": self.manual_inputs["wind_kw"],
                "load_kw": self.manual_inputs["load_kw"],
                "battery_soc": self.manual_inputs["battery_soc"],
                "flow_battery_soc": self.manual_inputs["flow_battery_soc"],
                "hydrogen_storage_kg": self.manual_inputs["hydrogen_storage_kg"],
            }
        return None  # AUTO mode - use AI/simulator
