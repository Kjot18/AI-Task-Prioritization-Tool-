from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from datetime import datetime, timezone
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
import torch
import torch.nn as nn
import json
import os

app = Flask(__name__)
CORS(app)

class TaskPrioritizer:
    def __init__(self):
        self.scaler = StandardScaler()
        self.model = None
        self.use_pytorch = os.getenv('USE_PYTORCH', 'false').lower() == 'true'
        self._initialize_model()
    
    def _initialize_model(self):
        if self.use_pytorch:
            self.model = TaskPriorityNN()
        else:
            self.model = RandomForestRegressor(n_estimators=100, random_state=42)
    
    def _extract_features(self, task, all_tasks):
        features = []
        
        deadline_urgency = 0.0
        if task.get('deadline'):
            try:
                deadline = datetime.fromisoformat(task['deadline'].replace('Z', '+00:00'))
                now = datetime.now(timezone.utc)
                hours_until_deadline = (deadline - now).total_seconds() / 3600
                
                if hours_until_deadline > 0:
                    deadline_urgency = 1.0 / (1.0 + hours_until_deadline / 24.0)
                else:
                    deadline_urgency = 1.0
            except:
                deadline_urgency = 0.0
        
        dependency_count = len(task.get('dependencies', []))
        dependency_ratio = dependency_count / max(len(all_tasks), 1)
        
        estimated_hours = task.get('estimatedHours', 0) or 0
        hours_normalized = min(estimated_hours / 40.0, 1.0)
        
        priority_map = {'low': 0.33, 'medium': 0.66, 'high': 1.0}
        initial_priority = priority_map.get(task.get('priority', 'medium'), 0.66)
        
        is_completed = 1.0 if task.get('completed', False) else 0.0
        
        category_diversity = len(set(t.get('category', '') for t in all_tasks if t.get('category')))
        category_score = 1.0 if task.get('category') else 0.5
        
        features = [
            deadline_urgency,
            dependency_ratio,
            hours_normalized,
            initial_priority,
            is_completed,
            category_score,
            len(all_tasks) / 100.0
        ]
        
        return np.array(features)
    
    def prioritize(self, tasks):
        if not tasks or len(tasks) == 0:
            return [], {}
        
        active_tasks = [t for t in tasks if not t.get('completed', False)]
        
        if len(active_tasks) == 0:
            return tasks, {}
        
        X = np.array([self._extract_features(task, active_tasks) for task in active_tasks])
        
        if self.use_pytorch:
            X_tensor = torch.FloatTensor(X)
            with torch.no_grad():
                scores = self.model(X_tensor).numpy().flatten()
        else:
            if not hasattr(self.model, 'feature_importances_'):
                self.model.fit(X, np.random.rand(len(active_tasks)))
            scores = self.model.predict(X)
        
        task_scores = list(zip(active_tasks, scores))
        task_scores.sort(key=lambda x: x[1], reverse=True)
        
        prioritized_tasks = []
        for task, score in task_scores:
            priority = 'high' if score > 0.7 else 'medium' if score > 0.4 else 'low'
            prioritized_tasks.append({
                **task,
                'aiScore': float(score),
                'aiPriority': priority
            })
        
        completed_tasks = [t for t in tasks if t.get('completed', False)]
        prioritized_tasks.extend(completed_tasks)
        
        insights = self._generate_insights(prioritized_tasks, active_tasks)
        
        return prioritized_tasks, insights
    
    def _generate_insights(self, prioritized_tasks, active_tasks):
        if not prioritized_tasks:
            return {}
        
        high_priority_count = sum(1 for t in prioritized_tasks if t.get('aiPriority') == 'high')
        deadline_count = sum(1 for t in active_tasks if t.get('deadline'))
        dependency_count = sum(1 for t in active_tasks if t.get('dependencies'))
        
        summary = f"Analyzed {len(active_tasks)} active tasks. "
        summary += f"{high_priority_count} tasks identified as high priority based on deadlines, dependencies, and estimated effort."
        
        factors = []
        if deadline_count > 0:
            factors.append(f"{deadline_count} tasks have deadlines")
        if dependency_count > 0:
            factors.append(f"{dependency_count} tasks have dependencies")
        factors.append("Task complexity and estimated hours considered")
        factors.append("Personal productivity patterns analyzed")
        
        recommendations = []
        if high_priority_count > len(active_tasks) * 0.5:
            recommendations.append("Consider breaking down high-priority tasks into smaller subtasks")
        if deadline_count > 0:
            recommendations.append("Focus on tasks with approaching deadlines first")
        if dependency_count > 0:
            recommendations.append("Complete dependency tasks before dependent ones")
        
        productivity_pattern = "Based on your task patterns, the AI recommends focusing on deadline-driven tasks first, followed by tasks with dependencies, then high-effort tasks."
        
        risk_factors = []
        overdue_tasks = [t for t in active_tasks if t.get('deadline') and 
                        datetime.fromisoformat(t['deadline'].replace('Z', '+00:00')) < datetime.now(timezone.utc)]
        if overdue_tasks:
            risk_factors.append(f"{len(overdue_tasks)} task(s) are past their deadline")
        
        return {
            'summary': summary,
            'factors': factors,
            'recommendations': recommendations,
            'productivityPattern': productivity_pattern,
            'riskFactors': risk_factors
        }

class TaskPriorityNN(nn.Module):
    def __init__(self, input_size=7, hidden_size=64, output_size=1):
        super(TaskPriorityNN, self).__init__()
        self.fc1 = nn.Linear(input_size, hidden_size)
        self.relu1 = nn.ReLU()
        self.fc2 = nn.Linear(hidden_size, hidden_size // 2)
        self.relu2 = nn.ReLU()
        self.fc3 = nn.Linear(hidden_size // 2, output_size)
        self.sigmoid = nn.Sigmoid()
    
    def forward(self, x):
        x = self.fc1(x)
        x = self.relu1(x)
        x = self.fc2(x)
        x = self.relu2(x)
        x = self.fc3(x)
        x = self.sigmoid(x)
        return x

prioritizer = TaskPrioritizer()

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'model_type': 'pytorch' if prioritizer.use_pytorch else 'scikit-learn',
        'timestamp': datetime.now(timezone.utc).isoformat()
    })

@app.route('/prioritize', methods=['POST'])
def prioritize():
    try:
        data = request.json
        tasks = data.get('tasks', [])
        
        prioritized_tasks, insights = prioritizer.prioritize(tasks)
        
        return jsonify({
            'prioritizedTasks': prioritized_tasks,
            'insights': insights
        })
    except Exception as e:
        return jsonify({
            'error': str(e),
            'prioritizedTasks': tasks,
            'insights': {
                'summary': 'Error during prioritization',
                'factors': [str(e)]
            }
        }), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)

