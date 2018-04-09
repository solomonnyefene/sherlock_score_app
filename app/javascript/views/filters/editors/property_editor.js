import React from 'react';
import createReactClass from 'create-react-class'
import _ from 'underscore';
import filterEditorMixin from './filter_editor_mixin';
import Common from 'views/common';
import FilterVariable from './filter_variable';
import { humanize } from 'util/format';

const NO_PROPERTY = 'no property selected';

const PropertyEditor = createReactClass({
  mixins: [
    filterEditorMixin('property', 'comparisonMode')
  ],

  _renderEditingState: function () {
    const { filter, onlyProperties = [] } = this.props;

    return (
      <div className="filter-view--mixin">
        <Common.PropertyPicker
          filter={filter}
          containerClass='kms-picker-container filter-condition--property-container'
          selectedItem={this.state.property}
          defaultLabel='Select trait'
          onChange={this._filterPropSetter('property')}
          onlyProperties={onlyProperties}
        />
      </div>
    );
  },

  _renderDescription: function () {
    const { property } = this.state;

    if (property) {
      return <FilterVariable>{humanize(property.getName())}</FilterVariable>;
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
