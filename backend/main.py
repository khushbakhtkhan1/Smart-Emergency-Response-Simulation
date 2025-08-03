from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import EmergencySimulator
from poisson_simulator import PoissonSimulator
import random
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from threading import Lock

app = FastAPI(title="Emergency Response Simulation API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

# Initialize simulator
simulator = EmergencySimulator()
poisson_simulator = PoissonSimulator()
simulator_lock = Lock()

@app.get("/")
async def root():
    return {"message": "Emergency Response Simulation API"}

@app.get("/api/state")
async def get_state():
    """Get current system state"""
    try:
        with simulator_lock:
            # Update simulation
            simulator.update_simulation()
            
            # Get current state
            current_state = simulator.get_current_state()
            active_incidents = simulator.get_active_incidents()
            metrics = simulator.get_metrics()

            return {
                "active_incidents": active_incidents,
                "available_units": current_state["available_units"],
                "metrics": metrics
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/queue-analysis")
async def get_queue_analysis():
    """Get queueing theory analysis for current system state"""
    try:
        return simulator.get_queue_analysis()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/markov-predictions")
async def get_markov_predictions(steps: int = 5, current_state: str = None):
    """Get Markov chain predictions for the next steps"""
    try:
        with simulator_lock:
            # Update simulation
            simulator.update_simulation()
            
            # Get Markov predictions from simulator
            return simulator.get_markov_predictions(steps, current_state)
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/poisson/simulate")
async def simulate_poisson(arrival_rate: float, duration: int):
    """Generate a new Poisson process simulation"""
    try:
        sim_id = poisson_simulator.generate_simulation(arrival_rate, duration)
        return {"simulation_id": sim_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/poisson/results/{sim_id}")
async def get_poisson_results(sim_id: str):
    """Get results of a specific Poisson simulation"""
    try:
        result = poisson_simulator.get_simulation(sim_id)
        # Convert numpy arrays to lists and float values to Python floats
        return {
            "arrival_rate": float(result["arrival_rate"]),
            "duration": int(result["duration"]),
            "time_intervals": [int(x) for x in result["time_intervals"]],
            "arrivals": [int(x) for x in result["arrivals"]],
            "inter_arrival_times": [float(x) for x in result["inter_arrival_times"]],
            "total_arrivals": int(result["total_arrivals"]),
            "mean_arrivals": float(result["mean_arrivals"]),
            "variance": float(result["variance"])
        }
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/poisson/compare")
async def compare_poisson(arrival_rate: float, duration: int):
    """Compare Poisson arrivals with random arrivals"""
    try:
        result = poisson_simulator.generate_comparison(arrival_rate, duration)
        # Convert numpy arrays to lists and float values to Python floats
        return {
            "poisson_arrivals": [float(x) for x in result["poisson_arrivals"]],
            "random_arrivals": [float(x) for x in result["random_arrivals"]],
            "time_intervals": [int(x) for x in result["time_intervals"]],
            "poisson_mean": float(result["poisson_mean"]),
            "random_mean": float(result["random_mean"]),
            "poisson_variance": float(result["poisson_variance"]),
            "random_variance": float(result["random_variance"])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
