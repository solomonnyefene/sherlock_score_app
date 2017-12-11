import PropTypes from 'prop-types';
import React, { Component } from 'react';
import EmptyState from 'components/empty_state';
import WeightItem from './weight_item';
import AddEvent from './add_event';
import BackboneConnections from 'higher_orders/backbone_connections';

import styles from './weights.scss';

const EMPTY_HEADLINE = "You don't have any weighted events";
const EMPTY_DESCRIPTION = 'Prioritize your events to configure your score.';

class WeightList extends Component {
  static propTypes = {
    events: PropTypes.object.isRequired,
    config: PropTypes.object.isRequired
  };

  _renderWeights () {
    const { config } = this.props;
    const weighted = config.getEvents();

    if (!weighted.length) {
      return <EmptyState headline={EMPTY_HEADLINE} description={EMPTY_DESCRIPTION} />;
    }

    return (
      <div>
        <span className={styles.events}>EVENT</span>
        <span className={styles.weight}>WEIGHT</span>
        <ul className={styles.list}>
          {weighted.map(event =>
            <li key={event.get('id')} className={styles.item}>
              <WeightItem event={event} config={config} />
            </li>
          )}
        </ul>
      </div>
    );
  }

  render () {
    const { events, config } = this.props;

    return (
      <div>
        {this._renderWeights()}
        <AddEvent events={events} config={config} />
      </div>
    );
  }
}

export default BackboneConnections([
  { propName: 'config', props: [], full: true }
], WeightList);
