import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { pluralize } from 'util/format';
import TextInput from 'components/core/text_input';
import FilterVariable from './filter_variable';
import BackboneConnections from 'higher_orders/backbone_connections';

class FrequencyValueEditor extends Component {
  static propTypes = {
    editing: PropTypes.bool.isRequired,
    filter: PropTypes.object.isRequired
  };

  render () {
    const { editing, filter } = this.props;
    const value = filter.get('frequencyValue') || 0;
    const suffix = pluralize(value, 'time');

    if (!editing) {
      return <FilterVariable>{value} {suffix}</FilterVariable>;
    }

    return (
      <span>
        <TextInput
          className='kms-text-input kms-text-input--inline kms-text-input--pill'
          ref='value'
          type='number'
          min='1'
          value={value}
          onChange={frequencyValue => filter.set({ frequencyValue })}
        />
        <label className="kms-text-input-label--inline">{suffix}</label>
      </span>
    );
  }
}

export default BackboneConnections([
  {
    propName: 'filter',
    props: ['frequencyValue'],
    full: true
  }
], FrequencyValueEditor);
