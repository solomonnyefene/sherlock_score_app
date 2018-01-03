import React from 'react';
import createReactClass from 'create-react-class'
import _ from 'underscore';
import filterEditorMixin from './filter_editor_mixin';
import Common from 'views/common';
import FilterVariable from './filter_variable';

const NO_EVENT = 'no event selected';

const FilterEventEditor = createReactClass({
  mixins: [
    filterEditorMixin('event')
  ],

  _renderEditingState: function () {
    return (
      <div className="filter-view--mixin">
        <Common.EventPicker
          containerClass='kms-picker-container filter-condition--event-container filter-condition--picker-container'
          selectedItem={this.state.event}
          defaultLabel='Select event'
          onChange={this._filterPropSetter('event')}
        />
      </div>
    );
  },

  _renderDescription: function () {
    if (this.state.event) {
      return (
        <FilterVariable>{this.state.event.getDisplayName()}</FilterVariable>
      );
    } else {
      return <span className="filter-editor--no-selection">{NO_EVENT}&nbsp;</span>;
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

export default FilterEventEditor;
