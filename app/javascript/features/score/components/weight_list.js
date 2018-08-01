import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, } from 'mobx-react';
import EmptyState from 'components/empty_state';
import WeightItem from 'features/score/components/weight_item';

import styles from './weight_list.scss';

const EMPTY_HEADLINE = 'Click on any event on the left to add it to your scoring profile';
const EMPTY_DESCRIPTION = 'Weigh your events to create your scoring model.';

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
        <div className={styles.container}>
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
