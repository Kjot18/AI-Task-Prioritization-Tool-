# AI-Powered Task Prioritization Tool

A web application that uses AI/ML to analyze user tasks and suggest optimal prioritization based on deadlines, dependencies, and personal productivity patterns.

## Tech Stack

- **Frontend**: React.js
- **Backend**: Node.js (Express)
- **ML Service**: Python (scikit-learn/PyTorch)
- **Serverless**: AWS Lambda

## Project Structure

```
├── frontend/          # React.js frontend application
├── backend/           # Node.js backend API
├── ml-service/        # Python ML service for task prioritization
├── lambda/            # AWS Lambda functions
└── docs/              # Documentation
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)
- npm or yarn
- pip

### Frontend Setup
```bash
cd frontend
npm install
npm start
```
The frontend will run on `http://localhost:3000`

### Backend Setup
```bash
cd backend
npm install
cp env.example .env
npm start
```
The backend will run on `http://localhost:3001`

### ML Service Setup
```bash
cd ml-service
pip install -r requirements.txt
python app.py
```
The ML service will run on `http://localhost:5000`

To use PyTorch instead of scikit-learn:
```bash
export USE_PYTORCH=true
python app.py
```

### Running All Services

1. Start ML Service (Terminal 1):
```bash
cd ml-service
python app.py
```

2. Start Backend (Terminal 2):
```bash
cd backend
npm start
```

3. Start Frontend (Terminal 3):
```bash
cd frontend
npm start
```

### AWS Lambda Deployment
```bash
cd lambda
npm install
./deploy.sh
```

Note: Ensure AWS credentials are configured and Serverless Framework is installed.

## Features

- **Task Management**: Add, update, and delete tasks with rich metadata
- **AI-Powered Prioritization**: 
  - Analyzes deadlines and calculates urgency scores
  - Considers task dependencies and relationships
  - Evaluates estimated effort and complexity
  - Learns from personal productivity patterns
- **Smart Insights**: Get AI-generated recommendations and risk factors
- **Real-time Updates**: Priority scores update automatically as tasks change
- **Dual ML Models**: Supports both scikit-learn (Random Forest) and PyTorch (Neural Network)

## ML Model Details

The prioritization system uses machine learning to score tasks based on:

1. **Deadline Urgency**: Time until deadline (exponential decay function)
2. **Dependency Ratio**: Number of dependencies relative to total tasks
3. **Estimated Hours**: Normalized task complexity
4. **Initial Priority**: User-provided priority level
5. **Completion Status**: Whether task is already completed
6. **Category Score**: Task categorization impact
7. **Task Count**: Overall workload consideration

The system can use either:
- **Random Forest Regressor** (scikit-learn): Fast, interpretable, good for small datasets
- **Neural Network** (PyTorch): More complex patterns, better for larger datasets

## API Endpoints

### Backend API (`/api`)
- `GET /tasks` - Get all tasks
- `POST /tasks` - Create a new task
- `PUT /tasks/:id` - Update a task
- `DELETE /tasks/:id` - Delete a task
- `POST /tasks/prioritize` - Get AI-prioritized task list
- `GET /health` - Health check

### ML Service API
- `POST /prioritize` - Prioritize tasks using ML
- `GET /health` - Health check

## Environment Variables

### Backend
- `PORT`: Server port (default: 3001)
- `ML_SERVICE_URL`: ML service URL (default: http://localhost:5000)

### ML Service
- `PORT`: Server port (default: 5000)
- `USE_PYTORCH`: Use PyTorch model (default: false)

### Frontend
- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:3001/api)

