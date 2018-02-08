import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import LineChart from 'components/charts/line';
import Select from 'components/km_select';
import Donut from 'components/donut.js';
import { round } from 'util/format';
import moment from 'moment';
import styles from './hero.scss';
import Avatar from 'components/avatar';

const DATE_FORMAT = 'll'

const OPTIONS = [
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 60 days', key: 60 },
  { name: 'Last 90 days', key: 90 }
];

export default class Hero extends Component {
  static propTypes = {
    header: PropTypes.string,
    subHeader: PropTypes.string,
    score: PropTypes.number,
    scoreOverTime: PropTypes.array
  };

  state = {
    showScoreOverTime: false,
    range: 30
  }

  toggleScoreOverTime = () => {
    this.setState(prevState => ({ showScoreOverTime: !prevState.showScoreOverTime }));
  }

  chartData = () => {
    const { range } = this.state
    const { scoreOverTime, lastExport } = this.props

    moment.locale()

    return scoreOverTime
    .sort((a, b) => a.days_ago - b.days_ago)
    .slice(0, range - 1)
    .reverse()
    .map(({ score, days_ago }) => {
      const roundedScore = round(score * 100, 1)
      const date = moment(lastExport).subtract(days_ago, 'days').format(DATE_FORMAT)

      return {
        date,
        score: roundedScore
      }
    })
  }

  onRangeChange = ({ key }) => {
    const { scoreOverTime } = this.props

    if (scoreOverTime.length < key) {
      this.setState({ range: scoreOverTime.length })
    } else {
      this.setState({ range: key })
    }
  }

  render () {
    const { showScoreOverTime } = this.state;
    const { header, subHeader, score=0, showAvatar=false, email='none' } = this.props;

    const container = classNames(styles.container, { [styles.scoreOverTime]: showScoreOverTime })

    const nameContainer = classNames( styles.nameContainer, {
      [styles.withAvatar]: showAvatar !== false
    });

    const scoreOverTimeLabel = showScoreOverTime ? 'Hide history' : 'View history'

    return (
      <div>
        <div className={container}>
          <div className={nameContainer}>
            {showAvatar !== false && (
              <div
                className={styles.avatar}
              >
                <Avatar email={email} size={90}  />
              </div>
            )}
            <h1>{header}</h1>
            <p>{subHeader}</p>
          </div>

          <div className={styles.scoreContainer}>
            <Donut onClick={this.toggleScoreOverTime} percent={score} fillColor="#45c29e" textColor="#ffffff" topLabel="SCORE" bottomLabel={scoreOverTimeLabel} radius={70} strokeWidth={10} />
          </div>
        </div>

        { showScoreOverTime &&
          <div className={styles.scoreOverTimeContainer}>
              <div className={styles.header}>
                <h1>Score over time</h1>
                <Select options={OPTIONS} onChange={this.onRangeChange} />
              </div>
              <LineChart data={this.chartData()} />
          </div> }
      </div>
    );
  }
}
