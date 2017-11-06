import React from 'react';
import classNames from 'classnames';

import style from './summary.scss';
import Header from './header';

import Donut from 'components/donut';
import Dash from 'components/dash';

const Summary = () => (
  <div className={classNames(style.summary, style.cell)}>
    <Header label="Summary" />

    <h3>Avg Engagement Score</h3>
    <Donut percent={null} radius={100} strokeWidth={20} className={ style.donut } />

    <div className={ style.divider }></div>

    <h3>Active Users</h3>
    <Dash />
  </div>
)

export default Summary;
