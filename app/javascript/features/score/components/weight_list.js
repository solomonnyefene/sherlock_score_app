import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, } from 'mobx-react';
import EmptyState from 'components/empty_state';
import WeightItem from 'features/score/components/weight_item';

import styles from './weight_list.scss';

const EMPTY_HEADLINE = "You don't have any weighted events";
const EMPTY_DESCRIPTION = 'Prioritize your events to configure your score.';

@observer
class WeightList extends Component {
  static propTypes = {
    eventWeights: PropTypes.array.isRequired,
    onChange: PropTypes.func.isRequired,
  };

  render () {
    const { eventWeights, onChange } = this.props;

    if (!eventWeights.length) {
      return (
        <div className={styles.empty}>
          <EmptyState
            headline={EMPTY_HEADLINE}
            description={EMPTY_DESCRIPTION}
          />
        </div>
      );
    }

    return (
      <div className={styles.container}>
        <ul className={styles.list}>
          {eventWeights.map(pair =>
            <li key={pair.eventId} className={styles.item}>
              <WeightItem
                eventId={pair.eventId}
                eventName={pair.eventName}
                weight={pair.weight}
                onChange={onChange}
              />
            </li>
          )}
        </ul>
      </div>
    );
  }
}

export default WeightList;
