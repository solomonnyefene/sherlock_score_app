import React from 'react'

const Dashboard = () => (
  <div className="dashboard-container">
    <div className="summary cell">
      <h1>Summary</h1>
    </div>
    <div className="distribution cell">
      <h1>Score distribution</h1>
    </div>

    <div className="top">
      <div className="people cell">
        <h1>Top people</h1>
      </div>
      <div className="accounts cell">
        <h1>Top accounts</h1>
      </div>
    </div>

    <div className="engagement cell">
      <h1>Engagement score breakdown</h1>
    </div>
  </div>
)

export default Dashboard;
