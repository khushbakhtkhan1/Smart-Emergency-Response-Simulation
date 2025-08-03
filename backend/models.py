import numpy as np
from dataclasses import dataclass, asdict
from typing import List, Dict, Tuple, Optional
import random
from datetime import datetime, timedelta
from collections import defaultdict
import uuid

@dataclass
class Incident:
    id: str
    type: str  # 'medical', 'fire', 'police'
    location: str
    severity: str  # 'low', 'medium', 'high'
    wait_time: float
    
    def to_dict(self) -> dict:
        return {
            'id': self.id,
            'type': self.type,
            'location': self.location,
            'severity': self.severity,
            'wait_time': self.wait_time
        }

class EmergencySimulator:
    def __init__(self):
        # Initialize units count
        self.units = {
            'medical': 5,
            'fire': 3,
            'police': 4
        }
        
        # Initialize incidents
        self.incidents: List[Incident] = []
        self.incident_counter = 0
        
        # Initialize metrics
        self.metrics = {
            'average_response_time': 0,
            'average_wait_time': 0,
            'total_incidents': 0
        }
        
        # Initialize historical data tracking
        self.queue_history: List[Dict] = []
        self.wait_time_history: Dict[str, List[float]] = defaultdict(list)
        self.incident_counts: Dict[str, int] = defaultdict(int)
        self.wait_time_vs_queue: Dict[str, List[Tuple[int, float]]] = defaultdict(list)
        self.state_transitions = []  # Track state transitions for Markov chain
        
        # Initialize simulation time
        self.current_time = datetime.now()
        
        # Generate initial incidents
        self._generate_initial_incidents()

    def _generate_initial_incidents(self):
        """Generate some initial incidents and historical data"""
        # Initialize incident counts
        self.incident_counts = {
            'medical': 5,
            'fire': 3,
            'police': 4
        }
        
        # Generate initial queue history for the past 10 minutes
        start_time = self.current_time - timedelta(minutes=10)
        for i in range(11):  # 0 to 10 minutes
            timestamp = start_time + timedelta(minutes=i)
            self.queue_history.append({
                "timestamp": timestamp.isoformat(),
                "medical": random.randint(1, 4),
                "fire": random.randint(0, 3),
                "police": random.randint(1, 3)
            })
        
        # Generate initial wait time history
        for service in ['medical', 'fire', 'police']:
            self.wait_time_history[service] = [
                random.uniform(1, 15) for _ in range(20)
            ]
            
            # Generate initial wait time vs queue length data
            for _ in range(30):
                queue_len = random.randint(0, 5)
                wait_time = random.uniform(1, 20)
                self.wait_time_vs_queue[service].append((queue_len, wait_time))
        
        # Generate initial incidents
        for _ in range(10):
            self._generate_incident()

    def _generate_incident(self):
        """Generate a new incident"""
        incident_types = ['medical', 'fire', 'police']
        severities = ['low', 'medium', 'high']
        locations = ['downtown', 'suburbs', 'industrial']
        
        incident = Incident(
            id=f"INC{self.incident_counter:04d}",
            type=random.choice(incident_types),
            location=random.choice(locations),
            severity=random.choice(severities),
            wait_time=random.uniform(0, 10)
        )
        self.incidents.append(incident)
        self.incident_counter += 1
        
        # Update incident counts
        self.incident_counts[incident.type] += 1
        
        # Update wait time history
        self.wait_time_history[incident.type].append(incident.wait_time)
        
        # Record state transition
        if self.state_transitions:
            prev_state = self.state_transitions[-1]
            self.state_transitions.append(incident.type)
            # Keep only last 100 transitions for better adaptability
            if len(self.state_transitions) > 100:
                self.state_transitions.pop(0)
        else:
            self.state_transitions.append(incident.type)

    def update_simulation(self):
        """Update simulation state"""
        # Add new incidents randomly
        if random.random() < 0.3:  # 30% chance of new incident
            self._generate_incident()
        
        # Update wait times and handle completed incidents
        current_queues = {'medical': 0, 'fire': 0, 'police': 0}
        for incident in self.incidents[:]:
            incident.wait_time += 0.5  # Increment wait time
            current_queues[incident.type] += 1
            
            # Record wait time vs queue length relationship
            self.wait_time_vs_queue[incident.type].append(
                (current_queues[incident.type], incident.wait_time)
            )
            
            # Keep only last 100 points for wait time vs queue
            if len(self.wait_time_vs_queue[incident.type]) > 100:
                self.wait_time_vs_queue[incident.type].pop(0)
            
            # Randomly complete some incidents
            if random.random() < 0.2:  # 20% chance of completion
                self.incidents.remove(incident)
        
        # Update queue history
        self.queue_history.append({
            "timestamp": self.current_time.isoformat(),
            **current_queues
        })
        
        # Keep only last 30 history points
        if len(self.queue_history) > 30:
            self.queue_history.pop(0)
        
        # Update simulation time
        self.current_time += timedelta(minutes=1)

    def get_current_state(self) -> Dict:
        """Get current system state"""
        current_queues = {'medical': 0, 'fire': 0, 'police': 0}
        for incident in self.incidents:
            current_queues[incident.type] += 1
            
        return {
            "available_units": self.units,
            "queue_lengths": current_queues
        }

    def get_active_incidents(self) -> List[Dict]:
        """Get list of active incidents"""
        return [incident.to_dict() for incident in self.incidents]

    def get_metrics(self) -> Dict:
        """Get current metrics"""
        if not self.incidents:
            return self.metrics
            
        total_wait_time = sum(incident.wait_time for incident in self.incidents)
        self.metrics['average_wait_time'] = total_wait_time / len(self.incidents)
        self.metrics['total_incidents'] = self.incident_counter
        
        return self.metrics

    def get_queue_analysis(self) -> Dict:
        """Get detailed queue analysis including historical data"""
        # Calculate current service metrics
        service_metrics = {}
        for service in ['medical', 'fire', 'police']:
            service_incidents = [i for i in self.incidents if i.type == service]
            queue_length = len(service_incidents)
            wait_times = [i.wait_time for i in service_incidents]
            
            service_metrics[service] = {
                "utilization": min(1.0, queue_length / self.units[service]),
                "wait_time": np.mean(wait_times) if wait_times else 0,
                "service_time": random.uniform(10, 20),  # Simulated service time
                "queue_length": queue_length
            }

        # Prepare historical data
        queue_history_formatted = [{
            'timestamp': entry['timestamp'],
            'medical': entry['medical'],
            'fire': entry['fire'],
            'police': entry['police']
        } for entry in self.queue_history]

        # Calculate wait time distributions
        wait_time_dist = {
            service: {
                'min': min(times) if times else 0,
                'max': max(times) if times else 0,
                'mean': np.mean(times) if times else 0,
                'distribution': np.histogram(times, bins=10)[0].tolist() if times else []
            }
            for service, times in self.wait_time_history.items()
        }

        # Prepare wait time vs queue length heatmap data
        heatmap_data = {}
        for service, data in self.wait_time_vs_queue.items():
            if not data:
                continue
            queue_lengths, wait_times = zip(*data)
            heatmap, x_edges, y_edges = np.histogram2d(
                wait_times,
                queue_lengths,
                bins=(10, 10)
            )
            heatmap_data[service] = {
                'heatmap': heatmap.tolist(),
                'wait_time_bins': x_edges.tolist(),
                'queue_length_bins': y_edges.tolist()
            }

        return {
            'services': service_metrics,
            'queue_history': queue_history_formatted,
            'wait_time_distribution': wait_time_dist,
            'incident_volume': dict(self.incident_counts),
            'wait_time_heatmap': heatmap_data,
            'overall': {
                'average_wait_time': np.mean([m['wait_time'] for m in service_metrics.values()]),
                'average_service_time': np.mean([m['service_time'] for m in service_metrics.values()]),
                'utilization_rate': np.mean([m['utilization'] for m in service_metrics.values()]),
                'total_queue_length': sum(m['queue_length'] for m in service_metrics.values())
            }
        }

    def get_markov_predictions(self, steps: int = 5, current_state: str = None) -> Dict:
        """Get Markov chain predictions for future states"""
        states = ['medical', 'fire', 'police']
        
        # If no current state is provided, use the most recent incident type
        if not current_state:
            current_state = self.state_transitions[-1] if self.state_transitions else 'medical'

        # Calculate transition probabilities from actual transitions
        transitions = {
            'medical': {'medical': 0, 'fire': 0, 'police': 0},
            'fire': {'medical': 0, 'fire': 0, 'police': 0},
            'police': {'medical': 0, 'fire': 0, 'police': 0}
        }
        
        total_transitions = {
            'medical': 0,
            'fire': 0,
            'police': 0
        }

        # Count transitions
        for i in range(len(self.state_transitions) - 1):
            from_state = self.state_transitions[i]
            to_state = self.state_transitions[i + 1]
            transitions[from_state][to_state] += 1
            total_transitions[from_state] += 1

        # Calculate transition probabilities
        tpm = np.zeros((3, 3))
        for i, from_state in enumerate(states):
            for j, to_state in enumerate(states):
                if total_transitions[from_state] > 0:
                    tpm[i][j] = transitions[from_state][to_state] / total_transitions[from_state]
                else:
                    # If no transitions from this state, use uniform distribution
                    tpm[i][j] = 1/3

        # Convert current state to index
        current_state_idx = states.index(current_state)

        # Calculate probabilities for each step
        step_probabilities = []
        current_distribution = np.zeros(3)
        current_distribution[current_state_idx] = 1

        for step in range(steps):
            current_distribution = np.dot(current_distribution, tpm)
            step_probabilities.append({
                'step': step + 1,
                'medical': float(current_distribution[0]),
                'fire': float(current_distribution[1]),
                'police': float(current_distribution[2])
            })

        return {
            'transition_matrix': {
                'medical': {
                    'medical': float(tpm[0][0]),
                    'fire': float(tpm[0][1]),
                    'police': float(tpm[0][2])
                },
                'fire': {
                    'medical': float(tpm[1][0]),
                    'fire': float(tpm[1][1]),
                    'police': float(tpm[1][2])
                },
                'police': {
                    'medical': float(tpm[2][0]),
                    'fire': float(tpm[2][1]),
                    'police': float(tpm[2][2])
                }
            },
            'current_state': current_state,
            'predictions': step_probabilities
        }
