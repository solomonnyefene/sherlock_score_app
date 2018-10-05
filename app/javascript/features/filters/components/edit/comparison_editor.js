import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';

import styles from 'features/filters/components/edit/comparison_editor.scss';

const ComparisonEditor = props => {
  const {
    comparisonMode, comparisonModes, comparisonRangeMin, comparisonRangeMax,
    comparisonString, onChangeComparisonMode, onChangeComparisonString,
    onChangeComparisonRangeMin, onChangeComparisonRangeMax, isNumeric,
  } = props;
  const options = comparisonModes.map(({ key, label }) => ({ value: key, label }));
  const value = find(options, { value: comparisonMode });
  const valueDefinition = find(comparisonModes, { key: comparisonMode });

  return (
    <div>
      <div className={styles.field}>
        <Select
          options={options}
          value={value}
          onChange={onChangeComparisonMode}
        />
      </div>
      {valueDefinition.comparisonString && (
        <div className={styles.field}>
          <input
            type={isNumeric ? 'number' : 'text'}
            className={styles.comparisonString}
            value={comparisonString}
            placeholder="Enter text here"
            onChange={onChangeComparisonString}
          />
        </div>
      )}
      {valueDefinition.comparisonRange && (
        <div className={styles.field}>
          <input
            type="number"
            className={styles.range}
            value={comparisonRangeMin}
            onChange={onChangeComparisonRangeMin}
          />
          <input
            type="number"
            className={styles.range}
            value={comparisonRangeMax}
            onChange={onChangeComparisonRangeMax}
          />
        </div>
      )}
    </div>
  );
};

ComparisonEditor.propTypes = {
  comparisonMode: PropTypes.string.isRequired,
  comparisonModes: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })),
  comparisonRangeMin: PropTypes.number,
  comparisonRangeMax: PropTypes.number,
  comparisonString: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChangeComparisonMode: PropTypes.func,
  onChangeComparisonString: PropTypes.func,
  onChangeComparisonRangeMin: PropTypes.func,
  onChangeComparisonRangeMax: PropTypes.func,
};

ComparisonEditor.defaultProps = {
  onChangeComparisonMode: noop,
  onChangeComparisonString: noop,
  onChangeComparisonRangeMin: noop,
  onChangeComparisonRangeMax: noop,
};

export default observer(ComparisonEditor);
