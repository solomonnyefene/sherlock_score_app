import PropTypes from 'prop-types';
import React, { Component } from 'react';
import style from '../index.scss';
import Heading from 'components/layout/heading';
import LoadingTile from './loading_tile';
import LoadingChart from './loading_chart';

const LABELS = [
  'Most Engaged',
  'Engaged',
  'Passive',
  'Least Engaged'
];

const DefaultDashboard = () => (
  <div>
    <Heading>Score dashboard</Heading>
    <div className={style.dashboardContainer}>
      <LoadingTile />
      <LoadingChart labels={LABELS} />
    </div>
  </div>
);

export default DefaultDashboard;
