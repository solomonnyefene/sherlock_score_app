import React from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { find, } from 'lodash';
import { pluralize, } from 'util/format';

import styles from 'features/humanize/components/humanize.module.scss';
import Humanize from '../containers/humanize';


const HumanizeAccountCriteriaOperand = (props) => {
  const { criteria, frequencyOccurrence, frequencies, frequencyValue, period } = props;
  const frequency = find(frequencies, { value: frequencyOccurrence }).label;
  const suffix = pluralize(frequencyValue, 'time');

  return (
    <span className={styles.summary}>
      Account has done
      {' '}
      <span className={styles.value}>{criteria}</span>
      {' '}
      {frequency}
      {' '}
      <span className={styles.value}>
      {frequencyValue}
      {' '}
      {suffix}
      </span>
      {' '}
      <Humanize type="period" value={period} scope="user" />
    </span>
  );
};

HumanizeAccountCriteriaOperand.propTypes = {
  event: PropTypes.string.isRequired,
  negate: PropTypes.bool,
  frequencyOccurrence: PropTypes.string.isRequired,
  frequencies: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })).isRequired,
  frequencyValue: PropTypes.number.isRequired,
  firstEver: PropTypes.bool,
};

HumanizeAccountCriteriaOperand.defaultProps = {
  negate: false,
  firstEver: false,
};

export default observer(HumanizeAccountCriteriaOperand);
