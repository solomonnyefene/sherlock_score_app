import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeFrequencyOperand = (props) => {
 const {
   comparisonMode,
   comparisonRangeMax, 
   comparisonRangeMin,
   comparisonString} = props.value;
  const lookback = 7
   let mode = comparisonMode;
   const Mode = (mode) => {
     return  mode.replaceAll("_", " ")
   }
   const Maximum = () => {
     return parseInt(comparisonRangeMax) > lookback? lookback.toString() : comparisonRangeMax
   }
  return (
    <span className={styles.summary}>
      <span className={styles.type}>Frequency</span>
        {
          mode === 'in_range' && 
          <span className={styles.value}>{" " + comparisonRangeMin} and {Maximum(comparisonRangeMax)}</span>
        }
        {mode !== 'in_range' &&  <span className={styles.value}>{" " + Mode(mode)} {comparisonString}</span>  }
    </span>
  );
};

HumanizeFrequencyOperand.propTypes = {
  value: PropTypes.object.isRequired
};

export default observer(HumanizeFrequencyOperand);
