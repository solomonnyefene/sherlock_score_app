import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import ReactSelect from 'react-select';
import AsyncCreatableSelect from 'react-select/async-creatable';
import { ALL_COMPARISON_MODES } from 'features/filters/constants/index';
import each from 'lodash/each';
import groupBy from 'lodash/groupBy';
import { ALL } from './../../../date_picker/constants';

import styles from 'features/filters/components/edit/comparison_editor.module.scss';
import DatePicker from 'features/date_picker/containers/date_picker';

const ComparisonEditor = (props) => {
  const {
    comparisonMode,
    comparisonModes,
    comparisonRangeMin,
    comparisonRangeMax,
    comparisonString,
    onChangeDateRange,
    onChangeComparisonMode,
    onChangeComparisonString,
    onChangeComparisonRangeMin,
    onChangeComparisonRangeMax,
    isNumeric,
    getSuggestions,
    property,
    filter,
    dataType,
  } = props;
  const flattenedOptions = comparisonModes.reduce((memo, group) => {
    return memo.concat(group.options);
  }, []);
  const value = find(flattenedOptions, { value: comparisonMode });
  const valueDefinition = find(ALL_COMPARISON_MODES, { key: comparisonMode });

  const getSuggestionsOptions = (inputValue) =>
    getSuggestions(inputValue).then((results) =>
      results.map((value) => ({ value, label: value }))
    );
  const period = filter.dateRange;

  const lists = [];
  const groupedOptions = groupBy(ALL, 'definition');

  each(groupedOptions, (opts, name) =>
    lists.push({
      label: name,
      options: opts,
    })
  );

  return (
    <div>
      <div className={styles.field}>
        {period && dataType === 'datetime' ? (
          <DatePicker period={period} onChange={onChangeDateRange} />
        ) : (
          <Select
            options={comparisonModes}
            value={value}
            onChange={onChangeComparisonMode}
          />
        )}
        {}
      </div>
      {valueDefinition && (
        <React.Fragment>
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
                  onChange={(target) => onChangeComparisonString({ target })}
                  formatCreateLabel={(inputValue) => inputValue}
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
        </React.Fragment>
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
          label: PropTypes.string.isRequired,
        })
      ),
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
  property: PropTypes.string,
};

ComparisonEditor.defaultProps = {
  onChangeComparisonMode: noop,
  onChangeComparisonString: noop,
  onChangeComparisonRangeMin: noop,
  onChangeComparisonRangeMax: noop,
};

export default observer(ComparisonEditor);
