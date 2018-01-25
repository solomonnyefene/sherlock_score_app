import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Donut from 'components/donut';
import Dash from 'components/dash';
import { round, numeric } from 'util/format';

import style from './summary.scss';

class Summary extends Component {
  static propTypes = {
    average: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired
  };

  render () {
    const { average = null, total = null } = this.props;
    const percent = average === null ? null : Number(round(average * 100));
    const totalUsers = total === null ? <Dash /> : numeric(round(total));

    return (
      <div className={classNames(style.summary, style.cell)}>
        <Header styles={style.header} label="Summary" />
        <div>
          <h3>Avg Engagement Score</h3>
          <Donut
            percent={percent}
            radius={100}
            strokeWidth={20}
            className={style.donut}
          />
        </div>
        <div className={style.divider}></div>
        <div>
          <h3>Active Users</h3>
          <p className={style.result}>{totalUsers}</p>
        </div>
      </div>
    );
  }
}

export default Summary;
