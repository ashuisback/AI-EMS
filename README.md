# AI-Powered Energy Management System (AI-EMS)

A full-stack web application that manages renewable energy intermittency using AI-driven forecasting, optimization, and real-time control.

## 🎯 Overview

This AI-EMS predicts **solar generation, wind generation, and load demand** for the next 24 hours, then intelligently decides how to:
- Charge/discharge batteries (Li-ion and flow batteries)
- Run hydrogen systems (electrolyzer and fuel cell)
- Import/export from the grid

The system makes renewable energy **reliable and dispatchable** by replacing fixed-rule EMS with **AI-driven decisions** that are **explainable** to operators.

## 🏗️ System Architecture

### Backend
- **FastAPI** (Python) - REST API and WebSocket server
- **AI Modules**:
  - Forecasting Engine (solar, wind, load predictions)
  - Decision Engine (AI-driven storage/dispatch decisions)
  - Control Engine (converts decisions to setpoints)
- **EMS Simulator** - Simulates real-time system state

### Frontend
- **React.js** with Vite
- **Tailwind CSS** - Modern, responsive UI
- **Recharts** - Data visualization
- **WebSocket** - Real-time updates

## 📁 Project Structure

```
EMS/
├── backend/
│   ├── app.py                 # FastAPI main application
│   ├── requirements.txt       # Python dependencies
│   ├── ai/
│   │   ├── forecast.py        # Forecasting engine
│   │   ├── decision.py        # AI decision engine
│   │   └── control.py         # Control layer
│   └── services/
│       └── ems_simulator.py   # System state simulator
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── src/
│       ├── App.jsx            # Main app component
│       ├── pages/
│       │   ├── Dashboard.jsx      # Real-time dashboard
│       │   ├── ForecastView.jsx    # 24-hour forecasts
│       │   ├── DecisionView.jsx   # AI decisions
│       │   └── ControlPanel.jsx   # Control panel
│       └── services/
│           ├── api.js         # REST API client
│           └── websocket.js   # WebSocket client
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.8+**
- **Node.js 16+** and npm/yarn
- **Git**

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Start the FastAPI server:
```bash
python app.py
```

Or using uvicorn directly:
```bash
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 📡 API Endpoints

### REST API

- `GET /` - API status
- `GET /forecast` - Get 24-hour forecast (solar, wind, load)
- `GET /decision` - Get AI decisions for next 24 hours
- `GET /state` - Get current system state
- `GET /setpoints` - Get current control setpoints

### WebSocket

- `WS /ws` - Real-time updates (state, forecast, decisions, setpoints)

## 🎨 Features

### 1. Dashboard
- Real-time monitoring of solar, wind, and load
- Battery state of charge (SOC) visualization
- Grid import/export status
- Live metrics with auto-refresh

### 2. Forecast View
- 24-hour forecasts for:
  - Solar generation
  - Wind generation
  - Load demand
- Interactive charts with Recharts
- Forecast summaries and statistics

### 3. AI Decision View
- Hour-by-hour AI decisions
- Decision explanations
- Action distribution visualization
- Interactive timeline

### 4. Control Panel
- Current control setpoints
- System status indicators
- Auto/Manual mode toggle
- Manual override (demo feature)

## 🔧 Configuration

### Backend Configuration

System parameters can be adjusted in `backend/ai/decision.py`:
- Battery capacities
- Electrolyzer/Fuel cell max power
- Grid import/export limits

### Frontend Configuration

API endpoint can be changed in `frontend/src/services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8000'
```

## 🧪 Testing

### Test Backend API

```bash
# Test forecast endpoint
curl http://localhost:8000/forecast

# Test decision endpoint
curl http://localhost:8000/decision

# Test state endpoint
curl http://localhost:8000/state
```

### Test WebSocket

You can use a WebSocket client or browser console:
```javascript
const ws = new WebSocket('ws://localhost:8000/ws');
ws.onmessage = (event) => console.log(JSON.parse(event.data));
```

## 📊 How It Works

1. **Forecasting**: The system generates 24-hour forecasts for solar, wind, and load using realistic patterns and models.

2. **Decision Making**: Based on forecasts and current system state, the AI decides:
   - When to charge/discharge batteries
   - When to run electrolyzer (produce hydrogen)
   - When to run fuel cell (consume hydrogen)
   - When to import/export from grid

3. **Control**: Decisions are converted into control setpoints that would be sent to physical systems.

4. **Visualization**: The frontend displays all data in real-time with clear visualizations and explanations.

## 🎯 Use Cases

- **Hackathons**: Demo AI-powered energy management
- **Interviews**: Showcase full-stack development skills
- **Education**: Learn about renewable energy systems
- **Research**: Base for advanced EMS research

## 🔮 Future Enhancements

- Market price forecasting
- Reinforcement learning decision engine
- Role-based access control
- Cloud deployment (AWS, Azure, GCP)
- Hardware integration
- Historical data analysis
- Alerting and notifications

## 📝 License

This project is open source and available for educational and demonstration purposes.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest features
- Submit pull requests

## 📧 Support

For questions or issues, please open an issue on the repository.

---

**Built with ❤️ for clean energy management**
