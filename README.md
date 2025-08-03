# Emergency Response Simulation System

A real-time emergency response simulation system that demonstrates queuing theory and Markov chains in action. The system simulates emergency service allocation and predicts incident patterns in a smart city environment.

## Features

- Real-time emergency incident simulation using queuing theory
- Resource allocation for emergency units (ambulances, fire trucks, police)
- Markov chain-based incident prediction
- Interactive dashboard with real-time metrics
- Detailed statistics and analytics
- Unit management interface

## Technology Stack

- Backend: Python with FastAPI
- Frontend: React with TypeScript
- UI Framework: Material-UI
- Data Visualization: Nivo Charts, Recharts
- Real-time Updates: WebSocket

## Getting Started

### Prerequisites

- Python 3.8+
- Node.js 14+
- npm or yarn

### Installation

1. Clone the repository
2. Set up the backend:
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

3. Set up the frontend:
   ```bash
   cd frontend
   npm install
   npm start
   ```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## Architecture

- Backend implements queuing theory for resource allocation
- Markov chains model the probability of different types of emergencies
- Real-time WebSocket communication between frontend and backend
- Responsive UI with modern Material Design
