import React from 'react';
import Header from './header';
import Donut from '../components/donut';
import Dash from '../components/dash';

const Dashboard = () => (
  <div className="dashboard-container">
    <div className="summary cell">
      <Header label="Summary" />

      <h3>Avg Engagement Score</h3>
      <Donut percent={80} />

      <div class="divider"></div>

      <h3>Active Users</h3>
      <Dash />
    </div>
    <div className="distribution cell">
      <Header label="Score distribution" />
    </div>

    <div className="top">
      <div className="people cell">
        <Header label="Top people" />
      </div>
      <div className="accounts cell">
        <Header label="Top accounts" />
      </div>
    </div>

    <div className="engagement cell">
      <Header label="Engagement score breakdown" />
    </div>
  </div>
)

export default Dashboard;
