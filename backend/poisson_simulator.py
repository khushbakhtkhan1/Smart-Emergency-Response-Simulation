import numpy as np
from typing import List, Dict, Tuple
from dataclasses import dataclass
from datetime import datetime, timedelta

@dataclass
class PoissonSimulation:
    arrival_rate: float
    duration: int  
    time_intervals: List[float]
    arrivals: List[int]
    inter_arrival_times: List[float]

class PoissonSimulator:
    def __init__(self):
        self.simulations: Dict[str, PoissonSimulation] = {}

    def generate_simulation(self, arrival_rate: float, duration: int) -> str:
        """Generate a new Poisson process simulation"""
        # Generate time intervals (in minutes)
        time_intervals = list(range(duration))
        
        # Generate number of arrivals for each interval using Poisson distribution
        arrivals = list(np.random.poisson(arrival_rate, duration))
        
        # Generate inter-arrival times using exponential distribution
        inter_arrival_times = list(np.random.exponential(1/arrival_rate, sum(arrivals)))
        
        # Create simulation object
        sim_id = datetime.now().strftime("%Y%m%d%H%M%S")
        self.simulations[sim_id] = PoissonSimulation(
            arrival_rate=arrival_rate,
            duration=duration,
            time_intervals=time_intervals,
            arrivals=arrivals,
            inter_arrival_times=inter_arrival_times
        )
        
        return sim_id

    def get_simulation(self, sim_id: str) -> Dict:
        """Get simulation results by ID"""
        if sim_id not in self.simulations:
            raise ValueError("Simulation not found")
            
        sim = self.simulations[sim_id]
        return {
            "arrival_rate": sim.arrival_rate,
            "duration": sim.duration,
            "time_intervals": sim.time_intervals,
            "arrivals": sim.arrivals,
            "inter_arrival_times": sim.inter_arrival_times,
            "total_arrivals": sum(sim.arrivals),
            "mean_arrivals": np.mean(sim.arrivals),
            "variance": np.var(sim.arrivals)
        }

    def generate_comparison(self, arrival_rate: float, duration: int) -> Dict:
        """Generate comparison between Poisson and random arrivals"""
        poisson_arrivals = np.random.poisson(arrival_rate, duration)
        random_arrivals = np.random.randint(
            max(0, int(arrival_rate - 2)), 
            int(arrival_rate + 3), 
            duration
        )
        
        return {
            "poisson_arrivals": list(poisson_arrivals),
            "random_arrivals": list(random_arrivals),
            "time_intervals": list(range(duration)),
            "poisson_mean": np.mean(poisson_arrivals),
            "random_mean": np.mean(random_arrivals),
            "poisson_variance": np.var(poisson_arrivals),
            "random_variance": np.var(random_arrivals)
        }
