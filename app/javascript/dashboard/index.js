import PropTypes from 'prop-types';
import React, { Component } from 'react';
import style from './index.scss';
import classNames from 'classnames';
import Distribution from './components/distribution';
import ScoreOverTime from './components/score_over_time';
import Summary from './components/summary';
import ConfigureScore from './components/configure_score';
import TopUsers from './components/top_users';
import TopAccounts from './components/top_accounts';
import Breakdown from './components/breakdown';
import getScore from 'components/decorators/get_score'
import ChartWithTabs from './components/chart_with_tabs';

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
        </div>
      </div>
    );
  }
}

//           <div className={classNames(style.topContainer)}>
//             <TopUsers topUsers={topUsers} />
//             <TopAccounts />
//           </div>
//           <Breakdown breakdown={breakdown} />

export default Dashboard;
