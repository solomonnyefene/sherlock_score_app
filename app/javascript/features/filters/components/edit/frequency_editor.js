import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import AsyncCreatableSelect from 'react-select/async-creatable';
import { ALL_COMPARISON_MODES } from 'features/filters/constants/index';

import styles from 'features/filters/components/edit/frequency_editor.module.scss';
import { options } from 'numeral';


class  FrequencyEditor extends React.Component{
  constructor(props){
    super(props);
    this.state = {
      minError: null, maxError:null,
      minRange: 0,
      maxRange: this.props.lookback
    }
  }
  render(){
    const {
        comparisonMode,
        comparisonModes,
        comparisonString,
        comparisonRangeMin,
        comparisonRangeMax,
        onChangeComparisonMode,
        onChangeComparisonString,
        onChangeComparisonRangeMin,
        onChangeComparisonRangeMax,
        isNumeric,
        getSuggestions,
        property,
        lookback,
      } = this.props;

      const flattenedOptions = comparisonModes.reduce((memo, group) => {
        return memo.concat(group.options);
      }, []);
    
      const value = find(flattenedOptions, { value: comparisonMode });
      const valueDefinition = find(ALL_COMPARISON_MODES, { key: comparisonMode });
    
      const dynamicOptionsArray = Array.from(Array(lookback + 1).keys()) 
      let Options = dynamicOptionsArray.map((item) => {
        return {label: item, value: item}
      })
   
      const RefinedComparisonModes = (comparisonModes) => {
        delete(comparisonModes[0].options[0]);
        delete(comparisonModes[0].options[1]);
        delete(comparisonModes[1]);
        return  comparisonModes
      }
    
    const handleRangeChange = (target, field) => {
      if(field === 'min'){
        onChangeComparisonRangeMin({target});
        this.setState({minRange: target.value});
      }else{
        onChangeComparisonRangeMax({target});
        this.setState({maxRange: target.value});
      }
    }

    const ValidRangeOptions = (field) => {
      const min = this.state.minRange;
      const max = this.state.maxRange;
      if(min === 0){
        if(field === 'min'){
          return Options.slice(0, -1);
        }
        if(field === 'max'){
          return Options.slice(1);
        }
      }else{
        if(field === 'min'){
          return Options.slice(0, max);
        }
        if(field === 'max'){
          return Options.slice(min + 2, -1);
        }
      }
    }
    const defaultValue = {label:comparisonString, value:comparisonString};
    return(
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
              value={defaultValue}
              onChange={target => onChangeComparisonString({ target })}
            />
          </div>
          <div className={styles.frequency}>&nbsp; out of {dynamicOptionsArray.length - 1} days </div>
        </div>
      )}
      {valueDefinition.comparisonRange && (
        <div className={styles.field}>
           <Select
              className={styles.select_range}
              options={ValidRangeOptions('min')}
              value={{label:comparisonRangeMin, value:comparisonRangeMin}}
              onChange={target => handleRangeChange(target, 'min' )}
            />
           <Select
              className={styles.select_range}
              options={ValidRangeOptions('max')}
              value={{label:comparisonRangeMax, value:comparisonRangeMax}}
              onChange={target => handleRangeChange(target, 'max')}
            />
        </div>
      )}
      </div>
    )
  }
}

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
