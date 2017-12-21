import React from 'react';
import createReactClass from 'create-react-class'
import _ from 'underscore';
import filterEditorMixin from './filter_editor_mixin';
import Common from 'views/common';
import FilterVariable from './filter_variable';

const NO_PROPERTY = 'no property selected';

const PropertyEditor = createReactClass({
  mixins: [
    filterEditorMixin('property', 'comparisonMode')
  ],

  _renderEditingState: function () {
    const { onlyProperties = [] } = this.props;

    return (
      <div className="filter-view--mixin">
        <Common.PropertyPicker
          containerClass='kms-picker-container filter-condition--property-container'
          selectedItem={this.state.property}
          defaultLabel='Select property'
          onChange={this._filterPropSetter('property')}
          showCalculatedProperties
          onlyProperties={onlyProperties}
        />
      </div>
    );
  },

  _renderDescription: function () {
    if (this.state.property) {
      return (
        <FilterVariable>{this.state.property.getDisplayName()}</FilterVariable>
      );
    } else {
      return <span className="filter-editor--no-selection">{NO_PROPERTY} </span>;
    }
  },

  render: function () {
    if (this.props.editing) {
      return this._renderEditingState();
    } else {
      return this._renderDescription();
    }
  }
});

export default PropertyEditor;
