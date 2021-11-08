import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import classnames from 'classnames';

import EmptyState from 'components/empty_state';
import Lookback from 'features/score/containers/lookback';
import WeightItem from 'features/score/components/weight_item';

import styles from './weight_list.module.scss';
import { withUseRole } from '../../../lib/hooks/useRole';

const EMPTY_HEADLINE = 'Which are the important events in your product?';
const EMPTY_DESCRIPTION =
  "Don't worry about getting it perfect - you can change it later";

@observer
class WeightList extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
    eventWeights: PropTypes.array.isRequired,
    onChange: PropTypes.func.isRequired,
    disabled: PropTypes.bool.isRequired,
  };

  render() {
    const { score, onChange, eventWeights, checkPermission } = this.props;
    const [hasEditScore, hasDeleteScore, hasCreateScore] = checkPermission([
      'score:update',
      'score:delete',
      'score:create',
    ]);

    const columnContainer = classnames(styles.container, styles.column);

    if (!eventWeights.length) {
      return (
        <div className={styles.container}>
          <div className={styles.arrow} />
          <EmptyState
            headline={EMPTY_HEADLINE}
            description={EMPTY_DESCRIPTION}
          />
        </div>
      );
    }

    return (
      <div className={columnContainer}>
        <div className={styles.lookback}>
          <Lookback
            score={score}
            tooltip="This defines how many days of event activity will be included in your scores."
          />
        </div>
        <ul className={styles.list}>
          {eventWeights.map((pair) => (
            <li key={pair.eventId} className={styles.item}>
              <WeightItem
                disabled={this.props.disabled}
                eventId={pair.eventId}
                eventName={pair.eventName}
                weight={pair.weight}
                onChange={onChange}
              />
            </li>
          ))}
        </ul>
      </div>
    );
  }
}

export default withUseRole(WeightList);
