"""
AI Forecasting Module
Predicts solar generation, wind generation, and load demand for the next 24 hours.
"""
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List
import random


class ForecastEngine:
    """Generates realistic forecasts for solar, wind, and load."""
    
    def __init__(self):
        self.random_seed = 42
        np.random.seed(self.random_seed)
        random.seed(self.random_seed)
    
    def forecast_solar(self, current_hour: int = None) -> List[float]:
        """
        Forecast solar generation for next 24 hours (kW).
        Simulates daily solar curve with some randomness.
        """
        if current_hour is None:
            current_hour = datetime.now().hour
        
        hours = list(range(24))
        solar_forecast = []
        
        for hour in hours:
            # Solar curve: peaks around noon (12-14), zero at night
            hour_of_day = (current_hour + hour) % 24
            
            if 6 <= hour_of_day <= 18:
                # Daytime: bell curve centered at 12
                solar_power = 100 * np.exp(-((hour_of_day - 12) ** 2) / 8)
                # Add some randomness (±20%)
                solar_power *= (0.8 + 0.4 * random.random())
            else:
                solar_power = 0
            
            solar_forecast.append(max(0, round(solar_power, 2)))
        
        return solar_forecast
    
    def forecast_wind(self, current_hour: int = None) -> List[float]:
        """
        Forecast wind generation for next 24 hours (kW).
        Simulates variable wind with some patterns.
        """
        if current_hour is None:
            current_hour = datetime.now().hour
        
        hours = list(range(24))
        wind_forecast = []
        
        base_wind = 50  # Base wind power
        for hour in hours:
            hour_of_day = (current_hour + hour) % 24
            
            # Wind tends to be higher at night and early morning
            if 0 <= hour_of_day <= 6 or 20 <= hour_of_day <= 23:
                wind_multiplier = 1.2 + 0.3 * random.random()
            else:
                wind_multiplier = 0.7 + 0.5 * random.random()
            
            wind_power = base_wind * wind_multiplier
            # Add some variability
            wind_power *= (0.7 + 0.6 * random.random())
            
            wind_forecast.append(max(0, round(wind_power, 2)))
        
        return wind_forecast
    
    def forecast_load(self, current_hour: int = None) -> List[float]:
        """
        Forecast load demand for next 24 hours (kW).
        Simulates daily load pattern with peaks.
        """
        if current_hour is None:
            current_hour = datetime.now().hour
        
        hours = list(range(24))
        load_forecast = []
        
        base_load = 80  # Base load
        for hour in hours:
            hour_of_day = (current_hour + hour) % 24
            
            # Load peaks: morning (7-9) and evening (18-21)
            if 7 <= hour_of_day <= 9:
                load_multiplier = 1.4 + 0.2 * random.random()  # Morning peak
            elif 18 <= hour_of_day <= 21:
                load_multiplier = 1.6 + 0.3 * random.random()  # Evening peak
            elif 0 <= hour_of_day <= 5:
                load_multiplier = 0.6 + 0.2 * random.random()  # Night low
            else:
                load_multiplier = 0.9 + 0.3 * random.random()  # Daytime
            
            load_power = base_load * load_multiplier
            load_forecast.append(max(0, round(load_power, 2)))
        
        return load_forecast
    
    def get_forecast(self) -> Dict[str, List[float]]:
        """
        Get complete forecast for solar, wind, and load.
        Returns dict with 24-hour arrays.
        """
        current_hour = datetime.now().hour
        
        return {
            "solar": self.forecast_solar(current_hour),
            "wind": self.forecast_wind(current_hour),
            "load": self.forecast_load(current_hour),
            "timestamp": datetime.now().isoformat(),
            "forecast_hours": list(range(24))
        }
