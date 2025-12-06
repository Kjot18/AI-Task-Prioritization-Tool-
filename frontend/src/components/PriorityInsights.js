import React from 'react';
import './PriorityInsights.css';

const PriorityInsights = ({ insights }) => {
  if (!insights) {
    return (
      <div className="PriorityInsights">
        <h2>AI Insights</h2>
        <div className="insights-placeholder">
          <p>Add tasks and click "Re-prioritize with AI" to see insights</p>
        </div>
      </div>
    );
  }

  return (
    <div className="PriorityInsights">
      <h2>AI Insights</h2>
      
      <div className="insights-content">
        <div className="insight-section">
          <h3>Prioritization Summary</h3>
          <p className="insight-text">{insights.summary}</p>
        </div>

        {insights.factors && insights.factors.length > 0 && (
          <div className="insight-section">
            <h3>Key Factors</h3>
            <ul className="factors-list">
              {insights.factors.map((factor, index) => (
                <li key={index}>{factor}</li>
              ))}
            </ul>
          </div>
        )}

        {insights.recommendations && insights.recommendations.length > 0 && (
          <div className="insight-section">
            <h3>Recommendations</h3>
            <ul className="recommendations-list">
              {insights.recommendations.map((rec, index) => (
                <li key={index}>{rec}</li>
              ))}
            </ul>
          </div>
        )}

        {insights.productivityPattern && (
          <div className="insight-section">
            <h3>Productivity Pattern</h3>
            <p className="insight-text">{insights.productivityPattern}</p>
          </div>
        )}

        {insights.riskFactors && insights.riskFactors.length > 0 && (
          <div className="insight-section risk-factors">
            <h3>Risk Factors</h3>
            <ul className="risk-list">
              {insights.riskFactors.map((risk, index) => (
                <li key={index}>{risk}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default PriorityInsights;

