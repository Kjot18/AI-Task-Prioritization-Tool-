const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

let tasks = [];
let taskIdCounter = 1;

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5000';

app.get('/api/tasks', (req, res) => {
  res.json(tasks);
});

app.post('/api/tasks', (req, res) => {
  const task = {
    id: `task-${taskIdCounter++}`,
    ...req.body,
    completed: false,
    createdAt: new Date().toISOString()
  };
  tasks.push(task);
  res.status(201).json(task);
});

app.put('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === req.params.id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  tasks[taskIndex] = {
    ...tasks[taskIndex],
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  
  res.json(tasks[taskIndex]);
});

app.delete('/api/tasks/:id', (req, res) => {
  const taskIndex = tasks.findIndex(t => t.id === req.params.id);
  if (taskIndex === -1) {
    return res.status(404).json({ error: 'Task not found' });
  }
  
  tasks.splice(taskIndex, 1);
  res.status(204).send();
});

app.post('/api/tasks/prioritize', async (req, res) => {
  try {
    const { tasks: taskList } = req.body;
    
    if (!taskList || taskList.length === 0) {
      return res.json({
        prioritizedTasks: [],
        insights: null
      });
    }

    const response = await axios.post(`${ML_SERVICE_URL}/prioritize`, {
      tasks: taskList
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error calling ML service:', error.message);
    
    res.status(500).json({
      error: 'Failed to prioritize tasks',
      message: error.message,
      prioritizedTasks: req.body.tasks,
      insights: {
        summary: 'ML service unavailable. Using default prioritization.',
        factors: ['Service temporarily unavailable']
      }
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
  console.log(`ML Service URL: ${ML_SERVICE_URL}`);
});

