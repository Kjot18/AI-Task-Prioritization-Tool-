import React from 'react';
import './TaskList.css';
import { format } from 'date-fns';

const TaskList = ({ tasks, prioritizedTasks, onUpdateTask, onDeleteTask, onPrioritize, loading }) => {
  const displayTasks = prioritizedTasks.length > 0 ? prioritizedTasks : tasks;

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ff4757';
      case 'medium':
        return '#ffa502';
      case 'low':
        return '#2ed573';
      default:
        return '#747d8c';
    }
  };

  const getPriorityBadge = (priority) => {
    return (
      <span
        className="priority-badge"
        style={{ backgroundColor: getPriorityColor(priority) }}
      >
        {priority.toUpperCase()}
      </span>
    );
  };

  const handleToggleComplete = (task) => {
    onUpdateTask(task.id, { completed: !task.completed });
  };

  return (
    <div className="TaskList">
      <div className="TaskList-header">
        <h2>Your Tasks</h2>
        {tasks.length > 0 && (
          <button
            onClick={onPrioritize}
            className="prioritize-btn"
            disabled={loading}
          >
            {loading ? 'Prioritizing...' : 'Re-prioritize with AI'}
          </button>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="empty-state">
          <p>No tasks yet. Add a task to get started!</p>
        </div>
      ) : (
        <div className="tasks-container">
          {displayTasks.map((task, index) => (
            <div
              key={task.id}
              className={`task-item ${task.completed ? 'completed' : ''}`}
              style={{
                borderLeft: `4px solid ${getPriorityColor(task.aiPriority || task.priority)}`
              }}
            >
              <div className="task-header">
                <div className="task-title-row">
                  <input
                    type="checkbox"
                    checked={task.completed || false}
                    onChange={() => handleToggleComplete(task)}
                    className="task-checkbox"
                  />
                  <h3 className="task-title">{task.title}</h3>
                  {prioritizedTasks.length > 0 && (
                    <span className="rank-badge">#{index + 1}</span>
                  )}
                </div>
                <div className="task-priority-row">
                  {getPriorityBadge(task.aiPriority || task.priority)}
                  {task.aiPriority && task.aiPriority !== task.priority && (
                    <span className="original-priority">
                      Original: {task.priority}
                    </span>
                  )}
                </div>
              </div>

              {task.description && (
                <p className="task-description">{task.description}</p>
              )}

              <div className="task-meta">
                {task.deadline && (
                  <span className="task-meta-item">
                    Deadline: {format(new Date(task.deadline), 'MMM dd, yyyy HH:mm')}
                  </span>
                )}
                {task.estimatedHours > 0 && (
                  <span className="task-meta-item">
                    Est: {task.estimatedHours}h
                  </span>
                )}
                {task.category && (
                  <span className="task-meta-item category">
                    {task.category}
                  </span>
                )}
              </div>

              {task.dependencies && task.dependencies.length > 0 && (
                <div className="task-dependencies">
                  <strong>Dependencies:</strong> {task.dependencies.join(', ')}
                </div>
              )}

              {task.aiScore !== undefined && (
                <div className="ai-score">
                  AI Priority Score: {task.aiScore.toFixed(2)}
                </div>
              )}

              <div className="task-actions">
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="delete-btn"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;

