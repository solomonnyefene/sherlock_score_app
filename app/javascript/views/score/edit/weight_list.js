import PropTypes from 'prop-types';
import React, { Component } from 'react';
import EmptyState from 'components/empty_state';
import WeightItem from './weight_item';
import Events from './events';
import { withScore } from 'score/context'
import styles from './weights.scss';

const EMPTY_HEADLINE = "You don't have any weighted events";
const EMPTY_DESCRIPTION = 'Prioritize your events to configure your score.';

@withScore
export default class WeightList extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired,
    events: PropTypes.object.isRequired
  }

  _renderWeights () {
    const { event_weights, updateWeightedEvent } = this.props.score

    if (!event_weights.length) {
      return <div className={styles.emptyContainer}><EmptyState headline={EMPTY_HEADLINE} description={EMPTY_DESCRIPTION} /></div>
    }

    return (
      <div style={{ flexGrow: 1 }}>
        <ul className={styles.list}>
          {event_weights.map(event =>
            <li key={event.id} className={styles.item}>
              <WeightItem event={event} onChange={updateWeightedEvent} />
            </li>
          )}
        </ul>
      </div>
    );
  }

  render () {
    return (
      <div style={{ display: 'flex', flexDirection: 'row', paddingTop: '12px'}}>
        <div className={styles.addBox}>
          <Events {...this.props} />
        </div>
        { this._renderWeights() }
      </div>
    )
  }
}
