import React from 'react';
import createReactClass from 'create-react-class'
import filterEditorMixin from './filter_editor_mixin';
import PropertyWithValueEditor from './property_with_value_editor';
import Actions from 'components/actions';
import ConditionSeparator from 'components/condition_separator';

const EventWithPropertyEditor = createReactClass({
  mixins: [
    filterEditorMixin('withProperty')
  ],

  _remove: function () {
    this._setFilterProps({
      withProperty: false
    });
  },

  _onAction: function (action) {
    switch (action) {
      case 'remove':
        return this._remove();
    }
  },

  _renderActions: function () {
    return (
      <Actions
        itemName="property"
        actions={['remove']}
        onClick={this._onAction}
      />
    );
  },

  _renderEditingState: function () {
    return (
      <div className='filter-v2--event-property'>
        <div className="filter-v2--condition-actions-container">
          {this._renderActions()}
        </div>
        <ConditionSeparator label='where' />
        <PropertyWithValueEditor {...this.props} />
      </div>
    );
  },

  _renderDescription: function () {
    return (
      <span>
        where&nbsp;
        <PropertyWithValueEditor {...this.props} />
      </span>
    );
  },

  render: function () {
    if (this.props.editing) {
      return this._renderEditingState();
    } else {
      return this._renderDescription();
    }
  }
});

export default EventWithPropertyEditor;
