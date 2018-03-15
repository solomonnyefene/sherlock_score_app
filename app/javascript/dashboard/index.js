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
import BackboneConnections from 'higher_orders/backbone_connections';

const SegmentConnection = () => {
  const segmentClasses = classNames(style.cell, style.segmentContainer);

  // Generated from Segment Enable Button JS
  // https://segment.com/docs/guides/partners/enable-with-segment.md/
  const segmentUrl = 'https://app.segment.com/enable?integration=sherlock&settings=bnVsbA%3D%3D';

  return (
    <div className={segmentClasses}>
      <h1>Connect Segment account</h1>
      <p>Connect us with your Segment account to start configuring your engagement score</p>
      <a href={segmentUrl} className={style.segmentButton}>Enable with Segment</a>

      <div
        className="segment-enable-button"
        data-integration="sherlock"
        data-size="large"
      />
    </div>
  );
};

class Dashboard extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired
  };

  render () {
    const { product, score, events } = this.props;
    const key = JSON.stringify(score.toJSON());
    const noEvents = events.length === 0;

    return (
      <div>
        <ConfigureScore product={product} score={score} events={events} />
        {noEvents && <SegmentConnection />}

        <div className={style.dashboardContainer}>
          <Summary score={score} updateKey={key} />
          <ChartWithTabs score={score} updateKey={key} />
          <div className={classNames(style.topContainer)}>
            <TopUsers score={score} updateKey={key} />
            <TopAccounts score={score} updateKey={key} />
          </div>
          <Breakdown score={score} updateKey={key} />
        </div>
      </div>
    );
  }
}

const WrappedClass = BackboneConnections([
  { propName: 'score', props: ['id', 'config'], full: true }
], Dashboard);

@getScore({
  loader: <div />,
  onNoResults: props => <ConfigureScore {...props} />
})
export default class extends Component {
  render () {
    return <WrappedClass {...this.props} />;
  }
}
