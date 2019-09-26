import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import AsyncCreatableSelect from 'react-select/lib/AsyncCreatable';
import { ALL_COMPARISON_MODES } from 'features/filters/constants/index';

import styles from 'features/filters/components/edit/comparison_editor.module.scss';

const ComparisonEditor = props => {
  const {
    comparisonMode,
    comparisonModes,
    comparisonRangeMin,
    comparisonRangeMax,
    comparisonString,
    onChangeComparisonMode,
    onChangeComparisonString,
    onChangeComparisonRangeMin,
    onChangeComparisonRangeMax,
    isNumeric,
    getSuggestions,
    property
  } = props;
  const flattenedOptions = comparisonModes.reduce((memo, group) => {
    return memo.concat(group.options);
  }, []);
  const value = find(flattenedOptions, { value: comparisonMode });
  const valueDefinition = find(ALL_COMPARISON_MODES, { key: comparisonMode });

  const getSuggestionsOptions = inputValue =>
    getSuggestions(inputValue).then(results =>
      results.map(value => ({ value, label: value }))
    );

  return (
    <div>
      <div className={styles.field}>
        <Select
          options={comparisonModes}
          value={value}
          onChange={onChangeComparisonMode}
        />
      </div>
      {valueDefinition.comparisonString && (
        <div className={styles.field}>
          {getSuggestions && comparisonMode === 'equals' ? (
            <AsyncCreatableSelect
              key={property}
              defaultOptions
              allowCreateWhileLoading
              value={{ value: comparisonString, label: comparisonString }}
              placeholder="Enter text here"
              createOptionPosition="first"
              loadOptions={getSuggestionsOptions}
              onChange={target => onChangeComparisonString({ target })}
              formatCreateLabel={inputValue => inputValue}
            />
          ) : (
            <input
              type={isNumeric ? 'number' : 'text'}
              className={styles.comparisonString}
              value={comparisonString}
              placeholder="Enter text here"
              onChange={onChangeComparisonString}
            />
          )}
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
  comparisonRangeMin: PropTypes.number,
  comparisonRangeMax: PropTypes.number,
  comparisonString: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onChangeComparisonMode: PropTypes.func,
  onChangeComparisonString: PropTypes.func,
  onChangeComparisonRangeMin: PropTypes.func,
  onChangeComparisonRangeMax: PropTypes.func,
  getSuggestions: PropTypes.func,
  property: PropTypes.string
};

ComparisonEditor.defaultProps = {
  onChangeComparisonMode: noop,
  onChangeComparisonString: noop,
  onChangeComparisonRangeMin: noop,
  onChangeComparisonRangeMax: noop
};

export default observer(ComparisonEditor);
