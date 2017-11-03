import React from 'react';
import classNames from 'classnames';

import style from './distribution.scss';
import Header from './header';

import BarChart from 'components/bar_chart';

const Distribution = () => (
  <div className={classNames(style.distribution, style.cell)}>
    <Header label="Score distribution" />

    <h3>Active users</h3>
    <BarChart data={null} />
  </div>
)

export default Distribution;
