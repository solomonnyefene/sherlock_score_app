import PropTypes from 'prop-types';
import React, { Component } from 'react';
import style from './index.scss';
import classNames from 'classnames';
import ConfigureScore from './components/configure_score';
import Summary from './components/summary';
import ChartWithTabs from './components/chart_with_tabs';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import Breakdown from './components/breakdown';
import getScore from 'components/decorators/get_score'

@getScore({
  loader: <div />,
  onNoResults: props => <ConfigureScore {...props} />
})
class Dashboard extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired
  };

  render () {
    const { product, score, events } = this.props;

    return (
      <div>
        <ConfigureScore product={product} score={score} events={events} />
        <div className={style.dashboardContainer}>
          <Summary score={score} />
          <ChartWithTabs score={score} />
          <div className={classNames(style.topContainer)}>
            <TopUsers score={score} />
            <TopAccounts />
          </div>
          <Breakdown score={score} />
        </div>
      </div>
    );
  }
}

export default Dashboard;
