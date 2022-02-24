import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { find } from 'lodash';
import { pluralize } from 'util/format';

import styles from 'features/humanize/components/humanize.module.scss';

const DID = 'Did event ';
const NOT = 'Did not do event ';

const HumanizeEventOperand = props => {
  const {
    event,
    negate,
    event_type,
    frequencyOccurrence,
    frequencies,
    frequencyValue,
    firstEver
  } = props;
  const occurrence = firstEver ? 'first_ever' : frequencyOccurrence;
  const frequency = find(frequencies, { value: occurrence }).label;
  const value = firstEver ? '' : frequencyValue;
  const suffix = firstEver ? '' : pluralize(frequencyValue, 'time');
   
  return (
    <span className={styles.summary}>
      <span className={styles.type}>
        {event_type === 'account_events'? 'ACCOUNT EVENT' : 'EVENT'}
      </span>
      {negate ? NOT : DID}
      <span className={styles.value}>{event}</span> {frequency} {value} {suffix}
    </span>
  );
};

HumanizeEventOperand.propTypes = {
  event: PropTypes.string.isRequired,
  negate: PropTypes.bool,
  frequencyOccurrence: PropTypes.string.isRequired,
  frequencies: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired,
  frequencyValue: PropTypes.number.isRequired,
  firstEver: PropTypes.bool
};

HumanizeEventOperand.defaultProps = {
  negate: false,
  firstEver: false
};

export default observer(HumanizeEventOperand);
