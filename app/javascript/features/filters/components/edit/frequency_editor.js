import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import AsyncCreatableSelect from 'react-select/async-creatable';
import { ALL_COMPARISON_MODES } from 'features/filters/constants/index';

import styles from 'features/filters/components/edit/frequency_editor.module.scss';
import { options } from 'numeral';

const FrequencyEditor = props => {
  const {
    comparisonMode,
    comparisonModes,
    comparisonString,
    onChangeComparisonMode,
    onChangeComparisonString,
    onChangeComparisonRangeMin,
    onChangeComparisonRangeMax,
    isNumeric,
    getSuggestions,
    property,
  } = props;
  
  const lookback = 7;
  const flattenedOptions = comparisonModes.reduce((memo, group) => {
    return memo.concat(group.options);
  }, []);

  const value = find(flattenedOptions, { value: comparisonMode });
  const valueDefinition = find(ALL_COMPARISON_MODES, { key: comparisonMode });

  const dynamicOptionsArray = Array.from(Array(lookback + 1).keys()) 
  const Options = dynamicOptionsArray.map((item) => {
    return {label: item, value: item}
  })

  const RefinedComparisonModes = (comparisonModes) => {
    delete(comparisonModes[0].options[0]);
    delete(comparisonModes[0].options[1]);
    delete(comparisonModes[1]);
    return  comparisonModes
  }

  const comparisonRangeMin = '0'
  const comparisonRangeMax = lookback;
      
  return (
    <div>
      <div className={styles.field}>
        <Select
          options={RefinedComparisonModes(comparisonModes)}
          value={value}
          onChange={onChangeComparisonMode}
        />
      </div>
      {valueDefinition.comparisonString && (
        <div className={styles.field}>
          <div className={styles.frequency}>
            <Select
              options={Options}
              defaultValue={Options[0].value}
              onChange={target => onChangeComparisonString({ target })}
            />
          </div>
          <div className={styles.frequency}>&nbsp; out of {dynamicOptionsArray.length - 1} days </div>
        </div>
      )}
      {valueDefinition.comparisonRange && (
        <div className={styles.field}>
          <input
            type="number"
            className={styles.range}
            defaultValue={comparisonRangeMin}
            onChange={onChangeComparisonRangeMin}
          />
          <input
            type="number"
            className={styles.range}
            defaultValue={comparisonRangeMax}
            onChange={onChangeComparisonRangeMax}
          />
        </div>
      )}
    </div>
  );
};

FrequencyEditor.propTypes = {
  comparisonMode: PropTypes.string.isRequired,
  comparisonModes: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      options: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired
        })
      )
    })
  ),
  FrequencyEditor: PropTypes.number,
  comparisonRangeMax: PropTypes.number,
  comparisonString: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChangeComparisonMode: PropTypes.func,
  onChangeComparisonString: PropTypes.func,
  onChangeComparisonRangeMin: PropTypes.func,
  onChangeComparisonRangeMax: PropTypes.func,
  getSuggestions: PropTypes.func,
  property: PropTypes.string
};

FrequencyEditor.defaultProps = {
  onChangeComparisonMode: noop,
  onChangeComparisonString: noop,
  onChangeComparisonRangeMin: noop,
  onChangeComparisonRangeMax: noop
};

export default observer(FrequencyEditor);
