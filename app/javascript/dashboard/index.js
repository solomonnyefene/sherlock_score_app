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
import Tabs from './components/tabs';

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
    // const tabs = [
    //   {
    //     key: 'distribution',
    //     name: 'Score Distribution',
    //     render: () => (
    //       <Distribution counts={scoreQuantiles} total={activeUserCount} />
    //     )
    //   },
    //   {
    //     key: 'overtime',
    //     name: 'Over Time',
    //     render: () => <ScoreOverTime overTime={overTime} />
    //   }
    // ];

    return (
      <div>
        <ConfigureScore product={product} score={score} events={events} />
        <div className={style.dashboardContainer}>
          <Summary score={score} />
        </div>
      </div>
    );
  }
}

//           <Summary
//           <Tabs tabs={tabs} />
//           <div className={classNames(style.topContainer)}>
//             <TopUsers topUsers={topUsers} />
//             <TopAccounts />
//           </div>
//           <Breakdown breakdown={breakdown} />

export default Dashboard;
