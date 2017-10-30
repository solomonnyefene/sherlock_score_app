import React from 'react';
import Header from './header';
import Donut from '../components/donut';

const Dashboard = () => (
  <div className="dashboard-container">
    <div className="summary cell">
      <Header label="Summary" />
      <Donut percent={30} />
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
