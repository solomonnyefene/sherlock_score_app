import PropTypes from 'prop-types';
import { noop } from 'underscore';
import React from 'react';
import createReactClass from 'create-react-class'
import Actions from 'components/actions';
import ErrorsFor from 'views/forms/errors_for';
import FilterOptions from './filter_options';
import filterEditorMixin from './editors/filter_editor_mixin';
import Icon from 'components/core/icon';
import TooltipButton from 'components/core/tooltip_button';
import PeriodEditor from './editors/period_editor';
import Frequency from 'views/filters/editors/frequency_occurrence_editor';
import EventWithProperty from 'views/filters/editors/event_with_property_editor';
import PopulatedValuesEditor from './editors/populated_values_editor';

const MAXIMUM_DEPTH = 2;

const FilterItemDetails = createReactClass({
  mixins: [filterEditorMixin()],

  getDefaultProps: function () {
    return {
      labels: {},
      setFocusedItem: noop,
      itemName: 'condition',
      editing: false,
      options: FilterOptions.DEFAULT
    };
  },

  _nest: function () {
    var filter = this.props.filter,
        list = filter.nestNode(),
        newFilter = list.createFilterOperand({
          type: 'event'
        });

    this.props.setFocusedItem(newFilter);
  },

  _renderFrequency () {
    const { options, filter } = this.props;
    const hasMixin = filter.hasMixin('frequency');
    const showMixin = FilterOptions.showMixin(options, 'frequency');
    const showFirstEver = FilterOptions.showMixin(options, 'first_ever');

    if (hasMixin && showMixin) {
      return (
        <Frequency {...this.props} showFirstEver={showFirstEver} />
      );
    }
  },

  _renderPeriod () {
    const { options, filter, editing } = this.props;
    const hasMixin = filter.hasMixin('date_range');
    const showMixin = FilterOptions.showMixin(options, 'date_range');

    if (hasMixin && showMixin) {
      return (
        <PeriodEditor
          options={options.periods}
          filter={filter}
          editing={editing}
          preventFutureDates={options.preventFutureDates}
        />
      );
    }
  },

  _renderEventWithPropertyEditor: function () {
    var hasWithProperty = this.props.filter.get('withProperty'),
        isEventWithProperty = this.props.filter.hasMixin('event_with_property'),
        showMixin = FilterOptions.showMixin(this.props.options, 'event_with_property');

    if (hasWithProperty && isEventWithProperty && showMixin) {
      return (
        <div className='filter-v2--condition-property complex-configuration'>
          <EventWithProperty
            filter={this.props.filter}
            editing={this.props.editing}
          />
        </div>
      );
    }
  },

  _renderEditor: function () {
    return <PopulatedValuesEditor {...this.props} />;
  },

  _renderValueEditor: function () {
    const { filter } = this.props;
    const hasValue = filter.hasMixin('value');
    const isEventWithProperty = filter.hasMixin('event_with_property');
    const showMixin = FilterOptions.showMixin(this.props.options, 'value');

    if (hasValue && !isEventWithProperty && showMixin) {
      return this._renderEditor();
    }
  },

  _onAction: function (action) {
    switch (action) {
      case 'add another nested':
        return this.props.addItem();

      case 'fork':
        return this._nest();

      case 'delete':
        return this.props.onRemove(this.props.filter);
    }
  },

  _aboveMaxDepth: function () {
    return this.props.filter.getDepth() < MAXIMUM_DEPTH;
  },

  _isNested: function () {
    return this.props.filter.getDepth() > 1;
  },

  _allowAddingPropertyToEvent: function () {
    const { editing, filter, options } = this.props;

    const hasMixin = filter.hasMixin('event_with_property');
    const showMixin = FilterOptions.showMixin(options, 'event_with_property');

    return editing && hasMixin && showMixin;
  },

  _allowForking: function () {
    const { options } = this.props;

    return options.nesting && this._aboveMaxDepth();
  },

  _allowAddNested: function () {
    return this.props.options.nesting && this._isNested();
  },

  _allowDelete: function () {
    return this.props.options.delete;
  },

  _renderActions: function () {
    const { overrideLabels } = this.props.options;
    const actions = [];

    if (this._allowForking()) {
      actions.push('fork');
    }

    if (this._allowAddNested()) {
      actions.push('add another nested');
    }

    if (this._allowDelete()) {
      actions.push('delete');
    }

    return (
      <Actions
        labels={overrideLabels}
        itemName={this.props.itemName}
        actions={actions}
        onClick={this._onAction}
      />
    );
  },

  _renderWithPropertyEditorButton: function () {
    if (this._allowAddingPropertyToEvent()) {
      return (
        <TooltipButton
          onClick={() => this._setFilterProps({ withProperty: true })}
          title="Add property to this event"
        >
          <Icon icon={Icon.NEST} iconHover />
        </TooltipButton>
      );
    }
  },

  _renderErrors: function () {
    return (
      <ErrorsFor
        sentencify
        model={this.props.filter}
        field='filter'
      />
    );
  },

  render: function () {
    return (
      <div>
        <div className="filter-v2--condition-actions-container">
          {this._renderActions()}
        </div>
        <div className="filter-v2--condition-editor">
          {this.props.children}
          {this._renderValueEditor()}
          {this._renderFrequency()}
          {this.props.editing && this._renderPeriod()}
          {this._renderWithPropertyEditorButton()}
        </div>
        {this._renderEventWithPropertyEditor()}
        {!this.props.editing && this._renderPeriod()}
        {this._renderErrors()}
      </div>
    );
  }
});

FilterItemDetails.contextTypes = {
  app: PropTypes.object.isRequired
};

export default FilterItemDetails;
