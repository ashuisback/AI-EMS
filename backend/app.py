"""
FastAPI Backend for AI-EMS
Main application entry point.
"""
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional
import asyncio
import json
import os
import re
from datetime import datetime

from ai.forecast import ForecastEngine
from ai.decision import DecisionEngine
from ai.control import ControlEngine
from services.ems_simulator import EMSSimulator
from services.mode_manager import ModeManager

app = FastAPI(title="AI-EMS Backend", version="1.0.0")

# CORS middleware - Allow localhost and Vercel deployments
allowed_origins = [
    "http://localhost:3000",
    "http://localhost:5173",
]

# Add Vercel domain from environment variable if set
if os.environ.get("VERCEL_URL"):
    vercel_url = os.environ.get("VERCEL_URL")
    allowed_origins.append(f"https://{vercel_url}")

# Add allowed origins from environment variable
if os.environ.get("ALLOWED_ORIGINS"):
    # Allow comma-separated list of origins
    origins_list = [origin.strip() for origin in os.environ.get("ALLOWED_ORIGINS").split(",") if origin.strip()]
    allowed_origins.extend(origins_list)

try:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins,
        allow_origin_regex=r"https://.*\.vercel\.app",  # Allow all *.vercel.app domains
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
except Exception as e:
    print(f"Warning: CORS middleware setup error: {e}")
    # Fallback to basic CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],  # Allow all origins as fallback
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

# Initialize engines
forecast_engine = ForecastEngine()
decision_engine = DecisionEngine()
control_engine = ControlEngine()
ems_simulator = EMSSimulator()
mode_manager = ModeManager()

# WebSocket connections
active_connections: List[WebSocket] = []


# Pydantic models for request validation
class ManualInputRequest(BaseModel):
    solar_kw: Optional[float] = None
    wind_kw: Optional[float] = None
    load_kw: Optional[float] = None
    battery_soc: Optional[float] = None
    flow_battery_soc: Optional[float] = None
    hydrogen_storage_kg: Optional[float] = None
    grid_available: Optional[bool] = None
    market_price: Optional[float] = None


class ModeRequest(BaseModel):
    mode: str  # "AUTO" or "MANUAL"


@app.get("/")
async def root():
    """Root endpoint."""
    return {"message": "AI-EMS Backend API", "status": "running"}


@app.get("/health")
async def health():
    """Health check endpoint for Railway."""
    return {"status": "healthy", "service": "AI-EMS Backend"}


@app.get("/forecast")
async def get_forecast():
    """Get 24-hour forecast for solar, wind, and load."""
    if mode_manager.is_manual_mode():
        # In manual mode, return current manual values as "forecast"
        manual = mode_manager.get_manual_inputs()
        # Create a forecast array with manual values repeated for 24 hours
        forecast = {
            "solar": [manual["solar_kw"]] * 24,
            "wind": [manual["wind_kw"]] * 24,
            "load": [manual["load_kw"]] * 24,
            "timestamp": datetime.now().isoformat(),
            "forecast_hours": list(range(24)),
            "mode": "MANUAL"
        }
    else:
        forecast = forecast_engine.get_forecast()
        forecast["mode"] = "AUTO"
    return JSONResponse(content=forecast)


@app.get("/decision")
async def get_decision():
    """Get AI decisions for next 24 hours."""
    try:
        # Get forecast (handles manual mode internally)
        if mode_manager.is_manual_mode():
            manual = mode_manager.get_manual_inputs()
            forecast_data = {
                "solar": [manual["solar_kw"]] * 24,
                "wind": [manual["wind_kw"]] * 24,
                "load": [manual["load_kw"]] * 24,
            }
            battery_soc = manual["battery_soc"]
            flow_battery_soc = manual["flow_battery_soc"]
            hydrogen_storage_kg = manual["hydrogen_storage_kg"]
        else:
            forecast = forecast_engine.get_forecast()
            forecast_data = {
                "solar": forecast["solar"],
                "wind": forecast["wind"],
                "load": forecast["load"],
            }
            current_state = ems_simulator.get_current_state()
            battery_soc = current_state["battery_soc"]
            flow_battery_soc = current_state["flow_battery_soc"]
            hydrogen_storage_kg = current_state["hydrogen_storage_kg"]
        
        # Make decisions (decision engine always runs, but uses manual inputs if in manual mode)
        # Note: decision engine now uses li_ion_soc and flow_battery_soc parameters
        decisions = decision_engine.get_decisions(
            forecast_data["solar"],
            forecast_data["wind"],
            forecast_data["load"],
            battery_soc,  # This is li_ion_soc
            flow_battery_soc,
            hydrogen_storage_kg
        )
        
        decisions["mode"] = mode_manager.get_mode()
        return JSONResponse(content=decisions)
    except Exception as e:
        import traceback
        error_msg = f"Error in get_decision: {str(e)}\n{traceback.format_exc()}"
        print(error_msg)  # Print to server logs
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/state")
async def get_state():
    """Get current system state."""
    if mode_manager.is_manual_mode():
        # Return manual inputs as state
        manual = mode_manager.get_manual_inputs()
        # Calculate net power
        net_power = (manual["solar_kw"] + manual["wind_kw"]) - manual["load_kw"]
        
        state = {
            "timestamp": datetime.now().isoformat(),
            "battery_soc": round(manual["battery_soc"], 3),
            "flow_battery_soc": round(manual["flow_battery_soc"], 3),
            "hydrogen_storage_kg": round(manual["hydrogen_storage_kg"], 2),
            "current_solar_kw": round(manual["solar_kw"], 2),
            "current_wind_kw": round(manual["wind_kw"], 2),
            "current_load_kw": round(manual["load_kw"], 2),
            "net_power_kw": round(net_power, 2),
            "grid_import_kw": round(max(0, -net_power), 2) if net_power < 0 else 0,
            "grid_export_kw": round(max(0, net_power), 2) if net_power > 0 else 0,
            "mode": "MANUAL"
        }
    else:
        state = ems_simulator.get_current_state()
        state["mode"] = "AUTO"
    return JSONResponse(content=state)


@app.get("/setpoints")
async def get_setpoints():
    """Get current control setpoints."""
    # Get decision data directly
    if mode_manager.is_manual_mode():
        manual = mode_manager.get_manual_inputs()
        forecast_data = {
            "solar": [manual["solar_kw"]] * 24,
            "wind": [manual["wind_kw"]] * 24,
            "load": [manual["load_kw"]] * 24,
        }
        battery_soc = manual["battery_soc"]
        flow_battery_soc = manual["flow_battery_soc"]
        hydrogen_storage_kg = manual["hydrogen_storage_kg"]
    else:
        forecast = forecast_engine.get_forecast()
        forecast_data = {
            "solar": forecast["solar"],
            "wind": forecast["wind"],
            "load": forecast["load"],
        }
        current_state = ems_simulator.get_current_state()
        battery_soc = current_state["battery_soc"]
        flow_battery_soc = current_state["flow_battery_soc"]
        hydrogen_storage_kg = current_state["hydrogen_storage_kg"]
    
    decisions = decision_engine.get_decisions(
        forecast_data["solar"],
        forecast_data["wind"],
        forecast_data["load"],
        battery_soc,  # This is li_ion_soc
        flow_battery_soc,
        hydrogen_storage_kg
    )
    
    # Get setpoints for hour 0 (current)
    current_decision = decisions["decisions"][0]
    # Convert structured dispatch to setpoints format
    setpoints = {
        "timestamp": datetime.now().isoformat(),
        "battery_charge_kw": current_decision["li_ion_battery"]["power_kw"] if current_decision["li_ion_battery"]["action"] == "CHARGE" else 0,
        "battery_discharge_kw": current_decision["li_ion_battery"]["power_kw"] if current_decision["li_ion_battery"]["action"] == "DISCHARGE" else 0,
        "flow_battery_charge_kw": current_decision["flow_battery"]["power_kw"] if current_decision["flow_battery"]["action"] == "CHARGE" else 0,
        "flow_battery_discharge_kw": current_decision["flow_battery"]["power_kw"] if current_decision["flow_battery"]["action"] == "DISCHARGE" else 0,
        "electrolyzer_power_kw": 0,  # Can be added later
        "fuel_cell_power_kw": 0,  # Can be added later
        "grid_import_kw": current_decision["grid"]["power_kw"] if current_decision["grid"]["action"] == "IMPORT" else 0,
        "grid_export_kw": current_decision["grid"]["power_kw"] if current_decision["grid"]["action"] == "EXPORT" else 0,
        "dispatch": current_decision,  # Include full dispatch data
        "mode": mode_manager.get_mode()
    }
    
    return JSONResponse(content=setpoints)


@app.post("/manual-input")
async def set_manual_input(input_data: ManualInputRequest):
    """Set manual input values (only works in MANUAL mode)."""
    if not mode_manager.is_manual_mode():
        raise HTTPException(status_code=400, detail="System is in AUTO mode. Switch to MANUAL mode first.")
    
    # Convert to dict, removing None values
    inputs = {k: v for k, v in input_data.dict().items() if v is not None}
    
    # Validate ranges
    if "battery_soc" in inputs and not (0 <= inputs["battery_soc"] <= 1):
        raise HTTPException(status_code=400, detail="battery_soc must be between 0 and 1")
    if "flow_battery_soc" in inputs and not (0 <= inputs["flow_battery_soc"] <= 1):
        raise HTTPException(status_code=400, detail="flow_battery_soc must be between 0 and 1")
    if "solar_kw" in inputs and inputs["solar_kw"] < 0:
        raise HTTPException(status_code=400, detail="solar_kw must be >= 0")
    if "wind_kw" in inputs and inputs["wind_kw"] < 0:
        raise HTTPException(status_code=400, detail="wind_kw must be >= 0")
    if "load_kw" in inputs and inputs["load_kw"] < 0:
        raise HTTPException(status_code=400, detail="load_kw must be >= 0")
    
    mode_manager.set_manual_inputs(inputs)
    return JSONResponse(content={
        "status": "success",
        "message": "Manual inputs updated",
        "inputs": mode_manager.get_manual_inputs(),
        "mode": mode_manager.get_mode()
    })


@app.post("/mode")
async def set_mode(mode_request: ModeRequest):
    """Set system mode (AUTO or MANUAL)."""
    success = mode_manager.set_mode(mode_request.mode)
    if not success:
        raise HTTPException(status_code=400, detail="Mode must be 'AUTO' or 'MANUAL'")
    
    return JSONResponse(content={
        "status": "success",
        "mode": mode_manager.get_mode(),
        "message": f"System switched to {mode_manager.get_mode()} mode"
    })


@app.get("/mode")
async def get_mode():
    """Get current system mode."""
    return JSONResponse(content={
        "mode": mode_manager.get_mode(),
        "manual_inputs": mode_manager.get_manual_inputs() if mode_manager.is_manual_mode() else None
    })


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time updates."""
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        while True:
            # Get state (handles manual mode)
            if mode_manager.is_manual_mode():
                manual = mode_manager.get_manual_inputs()
                net_power = (manual["solar_kw"] + manual["wind_kw"]) - manual["load_kw"]
                state = {
                    "timestamp": datetime.now().isoformat(),
                    "battery_soc": round(manual["battery_soc"], 3),
                    "flow_battery_soc": round(manual["flow_battery_soc"], 3),
                    "hydrogen_storage_kg": round(manual["hydrogen_storage_kg"], 2),
                    "current_solar_kw": round(manual["solar_kw"], 2),
                    "current_wind_kw": round(manual["wind_kw"], 2),
                    "current_load_kw": round(manual["load_kw"], 2),
                    "net_power_kw": round(net_power, 2),
                    "grid_import_kw": round(max(0, -net_power), 2) if net_power < 0 else 0,
                    "grid_export_kw": round(max(0, net_power), 2) if net_power > 0 else 0,
                    "mode": "MANUAL"
                }
                forecast = {
                    "solar": [manual["solar_kw"]] * 24,
                    "wind": [manual["wind_kw"]] * 24,
                    "load": [manual["load_kw"]] * 24,
                    "timestamp": datetime.now().isoformat(),
                    "forecast_hours": list(range(24)),
                    "mode": "MANUAL"
                }
                battery_soc = manual["battery_soc"]
                flow_battery_soc = manual["flow_battery_soc"]
                hydrogen_storage_kg = manual["hydrogen_storage_kg"]
            else:
                state = ems_simulator.get_current_state()
                state["mode"] = "AUTO"
                forecast = forecast_engine.get_forecast()
                forecast["mode"] = "AUTO"
                battery_soc = state["battery_soc"]
                flow_battery_soc = state["flow_battery_soc"]
                hydrogen_storage_kg = state["hydrogen_storage_kg"]
            
            # Get decisions
            decisions = decision_engine.get_decisions(
                forecast["solar"],
                forecast["wind"],
                forecast["load"],
                battery_soc,  # This is li_ion_soc
                flow_battery_soc,
                hydrogen_storage_kg
            )
            decisions["mode"] = mode_manager.get_mode()
            
            # Get setpoints from structured dispatch
            current_decision = decisions["decisions"][0]
            setpoints = {
                "timestamp": datetime.now().isoformat(),
                "battery_charge_kw": current_decision["li_ion_battery"]["power_kw"] if current_decision["li_ion_battery"]["action"] == "CHARGE" else 0,
                "battery_discharge_kw": current_decision["li_ion_battery"]["power_kw"] if current_decision["li_ion_battery"]["action"] == "DISCHARGE" else 0,
                "flow_battery_charge_kw": current_decision["flow_battery"]["power_kw"] if current_decision["flow_battery"]["action"] == "CHARGE" else 0,
                "flow_battery_discharge_kw": current_decision["flow_battery"]["power_kw"] if current_decision["flow_battery"]["action"] == "DISCHARGE" else 0,
                "electrolyzer_power_kw": 0,
                "fuel_cell_power_kw": 0,
                "grid_import_kw": current_decision["grid"]["power_kw"] if current_decision["grid"]["action"] == "IMPORT" else 0,
                "grid_export_kw": current_decision["grid"]["power_kw"] if current_decision["grid"]["action"] == "EXPORT" else 0,
                "dispatch": current_decision,
                "mode": mode_manager.get_mode()
            }
            
            # Send combined update
            update = {
                "type": "update",
                "state": state,
                "forecast": forecast,
                "decisions": decisions,
                "setpoints": setpoints,
                "mode": mode_manager.get_mode(),
                "timestamp": datetime.now().isoformat()
            }
            
            await websocket.send_json(update)
            await asyncio.sleep(5)  # Update every 5 seconds
            
    except WebSocketDisconnect:
        active_connections.remove(websocket)


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
