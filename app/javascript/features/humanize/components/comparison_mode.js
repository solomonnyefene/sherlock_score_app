import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { find } from 'lodash';

import styles from 'features/humanize/components/humanize.module.scss';

const HumanizeComparisonMode = props => {
  const {
    dataType,
    comparisonMode,
    comparisonModes,
    comparisonString,
    comparisonRangeMin,
    comparisonRangeMax

  } = props;
  const mode = find(comparisonModes, { key: comparisonMode });
  return (
    <span className={styles.summary}>
      {dataType !== "datetime" && mode.label}{' '}
      
      <span className={styles.value}>
         {mode.comparisonString && comparisonString }
          {mode.comparisonRange && `${comparisonRangeMin}–${comparisonRangeMax}`}
      </span>
    </span>
  );
};

HumanizeComparisonMode.propTypes = {
  comparisonMode: PropTypes.string.isRequired,
  comparisonModes: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      comparisonString: PropTypes.bool.isRequired,
      comparisonRange: PropTypes.bool.isRequired
    })
  ).isRequired,
  comparisonString: PropTypes.string,
  comparisonRangeMin: PropTypes.number,
  comparisonRangeMax: PropTypes.number
};

HumanizeComparisonMode.defaultProps = {};

export default observer(HumanizeComparisonMode);
