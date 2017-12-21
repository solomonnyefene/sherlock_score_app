import PropTypes from 'prop-types';
import classNames from 'classnames';
import React, { Component } from 'react';
import { findWhere, noop } from 'underscore';
import BackboneConnections from 'higher_orders/backbone_connections';
import Select from 'components/core/select';
import TextInput from 'components/core/text_input';
import PopupInput from 'components/core/popup_input';
import InputWithQuery from 'views/query_boxes/input_with_query';
import FilterVariable from './filter_variable';
import Period from 'models/period';

import {
  STRING_VALUE_FILTER_OPTIONS,
  NUMBER_VALUE_FILTER_OPTIONS,
  COMBINED_VALUE_FILTER_OPTIONS
} from './value_filter_options';

import styles from './populated_values_editor.scss';

class PopulatedValuesEditor extends Component {
  static propTypes = {
    editing: PropTypes.bool.isRequired,
    filter: PropTypes.object.isRequired
  };

  state = {
    focus: false,
    selectedValue: null
  };

  _topPropertyValuesQuery () {
    const { filterValues: { property } } = this.props;
    let period;

    if (!property) {
      return;
    }

    switch (property.get('name')) {
      case '__channel':
      case '__new_vs_returning':
      case 'km device category':
      case 'km device type':
        period = new Period({ type: 'preset', preset: 'last_7_days' });
        break;
      default:
        period = new Period({ type: 'preset', preset: 'last_30_days' });
    }

    const [startDate, endDate] = period.toDates();

    return {
      params: {
        property: property.get('index'),
        count: 1000,
        start_date: startDate.unix(),
        end_date: endDate.unix()
      },
      options: {
        limit: 1000,
        cache_max_age: 3600 * 12
      }
    };
  }

  _filterPropSetter = name => this._setFilterProp.bind(this, name);

  _filterOptionSetter = name => this._setFilterOption.bind(this, name);

  _setFilterProps (props) {
    this.props.filter.set(props);
  }

  _setFilterProp (name, value) {
    this._setFilterProps({ [name]: value });
  }

  _setFilterOption (name, option) {
    this._setFilterProp(name, option.key);
  }

  _renderMinMaxInputs () {
    const min = this.props.filterValues.comparisonRangeMin;
    const max = this.props.filterValues.comparisonRangeMax;

    return (
      <span>
        <TextInput
          className="filter--input-value kms-text-input kms-text-input--inline"
          value={min}
          placeholder="min"
          onChange={this._filterPropSetter('comparisonRangeMin')}
        />
        <TextInput
          className="filter--input-value kms-text-input kms-text-input--inline"
          value={max}
          placeholder="max"
          onChange={this._filterPropSetter('comparisonRangeMax')}
        />
      </span>
    );
  }

  _clickResult (datum) {
    this._setFilterProp('comparisonString', datum.property_value);
    this.setState({ selectedValue: datum.property_value });
  }

  _renderPopup () {
    const query = this._topPropertyValuesQuery();

    return (
      <InputWithQuery
        name="topPropertyValues"
        query={query}
        onChange={datum => this._clickResult(datum)}
        labelField='property_value'
        defaultLabel='Select a value'
        keyField='property_value'
      />
    );
  }

  _clickTextInput () {
    this.setState({ selectedValue: null });
  }

  _renderInput () {
    const { comparisonString, property } = this.props.filterValues;
    const { selectedValue } = this.state;

    if (!property || selectedValue) {
      return (
        <TextInput
          className="filter--input-value kms-text-input kms-text-input--inline"
          value={comparisonString}
          onChange={this._filterPropSetter('comparisonString')}
          onClick={() => this._clickTextInput()}
        />
      );
    }

    return (
      <div className={styles.populatedValuesEditor}>
        <PopupInput
          inline
          onSubmit={noop}
          className="filter--input-value kms-text-input kms-text-input--inline kms-inline"
          onChange={this._filterPropSetter('comparisonString')}
          openOnClick
          defaultValue={comparisonString}
          closeOnChange={false}
        >
          {this._renderPopup()}
        </PopupInput>
      </div>
    );
  }

  _renderComparisonValue () {
    const { comparisonMode } = this.props.filterValues;

    switch (comparisonMode) {
      case 'in_range':
        return this._renderMinMaxInputs();

      case 'equals':
      case 'contains':
      case 'begins_with':
      case 'ends_with':
      case 'greater_than':
      case 'less_than':
      case 'greater_than_or_equal_to':
      case 'less_than_or_equal_to':
        return this._renderInput();

      default:
        // comparisonMode is undefined
        return '';
    }
  }

  _currentMode () {
    const { comparisonMode } = this.props.filterValues;

    return findWhere(COMBINED_VALUE_FILTER_OPTIONS, {
      key: comparisonMode
    });
  }

  _getOptions () {
    const { property } = this.props.filterValues;
    const hasTextValues   = property && property.hasTextValues();
    const hasNumberValues = property && property.hasNumberValues();

    if (!property || (hasTextValues && hasNumberValues)) {
      return COMBINED_VALUE_FILTER_OPTIONS;
    }
    if (hasNumberValues) {
      return NUMBER_VALUE_FILTER_OPTIONS;
    }
    return STRING_VALUE_FILTER_OPTIONS;
  }

  _renderEditingState () {
    const { comparisonMode } = this.props.filterValues;
    const classes = {
      'kms-select-container--small': comparisonMode === 'in_range',
      'kms-select-container': true
    };

    return (
      <div className="filter-view--mixin">
        <Select
          containerClass={classNames(classes)}
          options={this._getOptions()}
          value={comparisonMode}
          onChange={this._filterOptionSetter('comparisonMode')}
        />
        {this._renderComparisonValue()}
      </div>
    );
  }

  _renderDescription () {
    const { comparisonMode } = this.props.filterValues;
    const humanizedMode = this._currentMode().name;
    let humanizedValue = this.props.filterValues.comparisonString;
    const min = this.props.filterValues.comparisonRangeMin;
    const max = this.props.filterValues.comparisonRangeMax;

    switch (comparisonMode) {
      case 'in_range':
        humanizedValue = min + ' and ' + max;
        break;

      case 'any_value':
      case 'empty':
        humanizedValue = '';
        break;
    }

    return (
      <span>
        {humanizedMode}
        {' '}
        {humanizedValue && <FilterVariable>{humanizedValue}</FilterVariable>}
      </span>
    );
  }

  render () {
    const { editing } = this.props;

    return editing ? this._renderEditingState() : this._renderDescription();
  }
}

export default BackboneConnections([
  {
    propName: 'filter',
    props: [
      'property',
      'comparisonMode',
      'comparisonString',
      'comparisonRangeMin',
      'comparisonRangeMax'
    ],
    full: true
  }
], PopulatedValuesEditor);
