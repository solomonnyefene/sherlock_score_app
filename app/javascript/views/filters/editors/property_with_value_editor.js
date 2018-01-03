import React from 'react';
import createReactClass from 'create-react-class'
import PropertyEditor from './property_editor';
import PopulatedValuesEditor from './populated_values_editor';

const PropertyWithValueEditor = createReactClass({
  _shouldLimitProperties () {
    const { filter } = this.props;
    const event = filter.get('event');
    let onlyProperties = [];

    if (filter.get('withProperty') && event) {
      onlyProperties = event.get('property_indices');
    }

    return onlyProperties;
  },

  render () {
    return (
      <span>
        <PropertyEditor
          {...this.props}
          onlyProperties={this._shouldLimitProperties()}
        />
        <PopulatedValuesEditor {...this.props} />
      </span>
    );
  }
});

export default PropertyWithValueEditor;
