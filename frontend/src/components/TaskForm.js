import React, { useState } from 'react';
import './TaskForm.css';

const TaskForm = ({ onAddTask }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    estimatedHours: '',
    priority: 'medium',
    dependencies: '',
    category: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const taskData = {
      ...formData,
      estimatedHours: parseFloat(formData.estimatedHours) || 0,
      dependencies: formData.dependencies
        ? formData.dependencies.split(',').map(d => d.trim()).filter(d => d)
        : [],
      createdAt: new Date().toISOString()
    };

    onAddTask(taskData);
    
    setFormData({
      title: '',
      description: '',
      deadline: '',
      estimatedHours: '',
      priority: 'medium',
      dependencies: '',
      category: ''
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="TaskForm">
      <h2>Add New Task</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Task Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="Enter task title"
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            placeholder="Enter task description"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="deadline">Deadline</label>
            <input
              type="datetime-local"
              id="deadline"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="estimatedHours">Estimated Hours</label>
            <input
              type="number"
              id="estimatedHours"
              name="estimatedHours"
              value={formData.estimatedHours}
              onChange={handleChange}
              min="0"
              step="0.5"
              placeholder="0"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="priority">Initial Priority</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="category">Category</label>
            <input
              type="text"
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              placeholder="e.g., Work, Personal"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="dependencies">Dependencies (comma-separated task IDs)</label>
          <input
            type="text"
            id="dependencies"
            name="dependencies"
            value={formData.dependencies}
            onChange={handleChange}
            placeholder="e.g., task-1, task-2"
          />
        </div>

        <button type="submit" className="submit-btn">Add Task</button>
      </form>
    </div>
  );
};

export default TaskForm;

