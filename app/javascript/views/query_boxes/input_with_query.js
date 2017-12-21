import PropTypes from 'prop-types';
import React, { Component } from 'react';
import QueryBox from './query_box';
import PickerList from 'components/core/picker_list';

class InputWithQuery extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
    keyField: PropTypes.string.isRequired,
    labelField: PropTypes.string.isRequired,
    defaultLabel: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired
  };

  shouldComponentUpdate () {
    // query changes handle updates
    return false;
  }

  _renderResults ({ name, onChange, keyField, labelField, defaultLabel, [name]: { results: { data } } }) {
    return (
      <PickerList
        className='picker-container'
        items={data}
        keyField={keyField}
        labelField={labelField}
        defaultLabel={defaultLabel}
        onChange={result => onChange(result)}
        highlight={false}
        searchPlaceholder='Search for a value'
      />
    );
  }

  render () {
    return (
      <QueryBox
        {...this.props}
        renderer={this._renderResults}
      />
    );
  }
}

export default InputWithQuery;
