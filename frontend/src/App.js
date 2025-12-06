import React, { useState, useEffect } from 'react';
import './App.css';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import PriorityInsights from './components/PriorityInsights';
import { getTasks, createTask, updateTask, deleteTask, prioritizeTasks } from './services/api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [prioritizedTasks, setPrioritizedTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState(null);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const data = await getTasks();
      setTasks(data);
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const handleAddTask = async (taskData) => {
    try {
      const newTask = await createTask(taskData);
      setTasks([...tasks, newTask]);
      await handlePrioritize();
    } catch (error) {
      console.error('Error adding task:', error);
    }
  };

  const handleUpdateTask = async (id, updates) => {
    try {
      const updatedTask = await updateTask(id, updates);
      setTasks(tasks.map(t => t.id === id ? updatedTask : t));
      await handlePrioritize();
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
      await handlePrioritize();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  const handlePrioritize = async () => {
    if (tasks.length === 0) {
      setPrioritizedTasks([]);
      setInsights(null);
      return;
    }

    setLoading(true);
    try {
      const result = await prioritizeTasks(tasks);
      setPrioritizedTasks(result.prioritizedTasks);
      setInsights(result.insights);
    } catch (error) {
      console.error('Error prioritizing tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Task Prioritization Tool</h1>
        <p>Intelligent task management powered by machine learning</p>
      </header>
      
      <main className="App-main">
        <div className="container">
          <div className="left-panel">
            <TaskForm onAddTask={handleAddTask} />
            <TaskList
              tasks={tasks}
              prioritizedTasks={prioritizedTasks}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onPrioritize={handlePrioritize}
              loading={loading}
            />
          </div>
          
          <div className="right-panel">
            <PriorityInsights insights={insights} />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

