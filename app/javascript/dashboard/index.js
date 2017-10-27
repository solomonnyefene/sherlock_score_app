import React from 'react'

const Dashboard = () => (
  <div className="dashboard">
    <div className="summary">
      <h1>Summary</h1>
    </div>
    <div className="distribution">
      <h1>Score distribution</h1>
    </div>

    <div className="top">
      <div className="people">
        <h1>Top people</h1>
      </div>
      <div className="accounts">
        <h1>Top accounts</h1>
      </div>
    </div>

    <div className="engagement">
      <h1>Engagement score breakdown</h1>
    </div>
  </div>
)

export default Dashboard;
