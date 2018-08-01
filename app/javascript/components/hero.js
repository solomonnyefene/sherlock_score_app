import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'lodash';
import classNames from 'classnames';
import LineChart from 'components/charts/line';
import Select from 'components/km_select';
import Donut from 'components/donut.js';
import { round } from 'util/format';
import moment from 'moment';
import styles from './hero.scss';
import Avatar from 'components/avatar';
import { range as createRange } from 'lodash'
import MaterialIcon from 'material-icons-react'
import ExcludeModal from 'modals/exclude_modal'
import IncludeModal from 'modals/include_modal'
import { post, destroy } from 'util/request_helpers'

const DATE_FORMAT = 'll';

const OPTIONS = [
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 60 days', key: 60 },
  { name: 'Last 90 days', key: 90 }
];

export default class Hero extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    scoreId: PropTypes.number.isRequired,
    scope: PropTypes.string.isRequired,
    excluded: PropTypes.bool.isRequired,
    header: PropTypes.string,
    subHeader: PropTypes.string,
    score: PropTypes.number,
    scoreEmoji: PropTypes.string,
    scoreOverTime: PropTypes.array
  };

  state = {
    includeModal: false,
    excludeModal: false,
    showScoreOverTime: false,
    range: 30
  }

  onOpenExclude = () => this.setState({ excludeModal: true })
  onCloseExclude = () => this.setState({ excludeModal: false })
  onSubmitExclude = () => {
    post(`/queries/scores/${this.props.scoreId}/blacklist/${this.props.scope}s`, { id: this.props.id })
    .then(() => {
      this.setState({ includeModal: false })
      location.reload()
    })
  }

  onOpenInclude = () => this.setState({ includeModal: true })
  onCloseInclude = () => this.setState({ includeModal: false })
  onSubmitInclude = () => {
    destroy(`/queries/scores/${this.props.scoreId}/blacklist/${this.props.scope}s/${this.props.id}`)
    .then(() => {
      this.setState({ includeModal: false })
      location.reload()
    })
  }

  toggleScoreOverTime = () => {
    this.setState(prevState => ({ showScoreOverTime: !prevState.showScoreOverTime }));

    if (!this.state.showScoreOverTime) {
      analytics.track('User score history viewed');
    }
  }

  chartData = () => {
    const { range } = this.state
    const { scoreOverTime, lastExport } = this.props

    moment.locale()

    return createRange(range)
    .map(days_ago => scoreOverTime.find(s => s.days_ago === days_ago) || ({ days_ago, score: 0 }))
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

  onRangeChange = ({ key }) => this.setState({ range: key })

  render () {
    const { includeModal, excludeModal, showScoreOverTime } = this.state;
    const { scope, excluded, header, subHeader, score=0, scoreEmoji, showAvatar=false, email='none', scoreOverTime } = this.props;

    const container = classNames(styles.container, { [styles.scoreOverTime]: showScoreOverTime })

    const nameContainer = classNames( styles.nameContainer, {
      [styles.withAvatar]: showAvatar !== false
    });

    const scoreOverTimeLabel = !!scoreOverTime && (showScoreOverTime ? 'Hide history' : 'View history')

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
            <h1>
              {header}
              { excluded
                ? <a onClick={this.onOpenInclude} className={classNames(styles.include, styles[scope])}><MaterialIcon icon="not_interested" color="#ffffff" size={14} /></a>
                : <a onClick={this.onOpenExclude} className={styles.exclude} title={`Exclude ${scope}`}><MaterialIcon icon="not_interested" color="#ffffff" size={18} /></a> }
            </h1>
            <p>{subHeader}</p>
          </div>

          <div className={styles.scoreContainer}>
            <Donut onClick={!!scoreOverTime ? this.toggleScoreOverTime : noop} percent={score} text={`${score}${scoreEmoji}`} fillColor="#45c29e" textColor="#ffffff" topLabel="SCORE" bottomLabel={scoreOverTimeLabel} radius={70} strokeWidth={10} />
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

        { excludeModal && <ExcludeModal scope={scope} onSubmit={this.onSubmitExclude} onClose={this.onCloseExclude} /> }
        { includeModal && <IncludeModal scope={scope} onSubmit={this.onSubmitInclude} onClose={this.onCloseInclude} /> }
      </div>
    );
  }
}
