import { contains, find, isEmpty, select, noop } from 'underscore';
import React from 'react';
import createReactClass from 'create-react-class'
import FilterOptions from './filter_options';
import Select from 'components/core/select';
import ConditionSeparator from 'components/condition_separator';
import Item from './item';
import filterEditorMixin from 'views/filters/editors/filter_editor_mixin';
import classNames from 'classnames';
import ListPeriodEditor from './editors/list_period_editor.js';
import Icon from 'components/core/icon';
import NewButton from 'components/core/new_button';
import GlobalPeriodEditor from './editors/global_period_editor';
import ErrorsFor from 'views/forms/errors_for';
import MaterialIcon from 'material-icons-react';
import ScopeDropdown from './scope_dropdown'

import styles from './list.scss';

const LIST_TYPE_OPTIONS = [
  {
    key: 'or',
    type: 'or',
    name: 'any of these'
  },
  {
    key: 'and',
    type: 'and',
    name: 'all of these'
  },
  {
    key: 'then',
    type: 'then',
    name: 'all of these in order'
  },
  {
    key: 'vs',
    type: 'vs',
    name: 'did these independently'
  }
];

const NESTED_LIST_TYPE_OPTIONS = [
  {
    key: 'or',
    name: 'OR'
  },
  {
    key: 'and',
    name: 'AND'
  }
];

const FilterListEditor = createReactClass({
  mixins: [
    filterEditorMixin('scope', 'type', 'operands', 'dateRange')
  ],

  statics: {
    _focusedItem: null
  },

  _getFocusedItem () {
    return this.constructor._focusedItem;
  },

  _setFocusedItem (newItem) {
    this.constructor._focusedItem = newItem;
  },

  getDefaultProps () {
    return {
      scopable: true,
      descText: 'Add rules to filter users',
      disabled: false,
      editable: true,
      numberItems: false,
      options: FilterOptions.DEFAULT,
      operatorText: 'Find people who did',
      addText: 'Add a condition',
      onAdd: noop,
      allowedAccounts: false
    };
  },

  _addFilter () {
    const { filter, onAdd } = this.props;

    const newFilter = filter.createFilterOperand({
      type: 'event'
    });

    this._setFocusedItem(newFilter);
    onAdd(newFilter);
  },

  _changeType (option) {
    this.props.filter.setOperator(option.key);
  },

  _removeFilter (filter) {
    this.props.filter.removeOperand(filter);
  },

  _isNested () {
    return !!this.props.filter && this.props.filter.getDepth() > 0;
  },

  _hasToggleableSeparator () {
    return this._isNested() && this.props.options.allowOperatorChange;
  },

  _onScopeChange(s) {
    this.props.filter.setScope(s)
  },

  _renderConditionSeparator (index) {
    if (index > 0) {
      return (
        <ConditionSeparator
          label={this.props.filter.type}
          toggleable={this._hasToggleableSeparator()}
          options={NESTED_LIST_TYPE_OPTIONS}
          onChange={this._changeType}
        />
      );
    }
  },

  _renderNode (filter, index) {
    const { editable, options, numberItems } = this.props;
    const focusOnMount = this._getFocusedItem() === filter;
    let editor;

    if (focusOnMount) {
      this._setFocusedItem(null);
    }

    if (filter.isList()) {
      editor = (
        <FilterListEditor
          filter={filter}
          options={options}
          editable={editable}
        />
      );
    } else {
      editor = (
        <Item
          scope={this.state.scope}
          filter={filter}
          number={numberItems && index + 1}
          options={options}
          editable={editable}
          onRemove={this._removeFilter}
          focusOnMount={focusOnMount}
          addItem={this._addFilter}
          setFocusedItem={this._setFocusedItem}
        />
      );
    }

    const classes = classNames({
      'filter-v2-list--list-nested-item': this._isNested()
    });

    return (
      <li key={filter.cid} className={classes}>
        {this._renderConditionSeparator(index)}
        {editor}
      </li>
    );
  },

  _renderGlobalDateRange () {
    const { globalDateRange, periods, preventFutureDates } = this.props.options;

    if (globalDateRange) {
      return (
        <GlobalPeriodEditor
          options={periods}
          filter={this.props.filter}
          preventFutureDates={preventFutureDates}
          editing
        />
      );
    }
  },

  _renderListDateRangePicker () {
    const { listDateRangePicker, periods, preventFutureDates } = this.props.options;

    if (listDateRangePicker) {
      return (
        <ListPeriodEditor
          options={periods}
          filter={this.props.filter}
          preventFutureDates={preventFutureDates}
          editing
        />
      );
    }
  },

  _renderOperatorSelect () {
    const { editable, options: { listTypes } } = this.props;

    const listOptions = select(LIST_TYPE_OPTIONS, ({ type }) => (
      contains(listTypes, type)
    ));

    if (editable) {
      return (
          <Select
            containerClass="kms-select-container"
            options={listOptions}
            value={this.state.type}
            onChange={this._changeType}
          />
      );
    }

    return (
      <span className="filter-v2-filter-options-label">
        {find(listOptions, option => option.type === this.state.type).name}
      </span>
    );
  },

  _renderOperator () {
    const { filter, hideOperator, operatorText } = this.props;

    if (!hideOperator) {
      return (
        <div className="filter-v2-filter-options">
          <span className="filter-v2-filter-options-label">
            {operatorText}
          </span>
          {this._renderOperatorSelect()}
          {this._renderListDateRangePicker()}
          {this._renderGlobalDateRange()}
          <ErrorsFor
            model={filter}
            field="dateRange"
          />
        </div>
      );
    }
  },

  _renderActions () {
    const { addText, disabled, editable, filter } = this.props;

    if (disabled) {
      return;
    }

    if (editable && !this._isNested()) {
      let width;

      if (filter.isEmpty()) {
        width = '100%';
      }

      return (
        <div className={styles.container}>
          <NewButton
            theme="link"
            className="filter-v2-list__add-condition"
            onClick={this._addFilter}
            style={{ width }}
          >
            <MaterialIcon icon="add_circle_outline" size={24} />
            {addText}
          </NewButton>
        </div>
      );
    }
  },

  _renderList () {
    const { operands } = this.state;
    var isNested = this._isNested();

    var conditionsClassNames = classNames({
      'filter-v2-list--conditions': true,
      'filter-v2-list--conditions__is-empty': isEmpty(operands),
      'filter-v2-list--conditions-nested': isNested,
      'filter-v2-list--conditions-static': !this.props.editable
    });

    var listClassNames = classNames({
      'filter-v2-list--list': !isNested,
      'filter-v2-list--list-nested': isNested
    });

    return (
      <div className={conditionsClassNames}>
        <ul className={listClassNames}>
          {operands.map(this._renderNode)}
        </ul>
        {this._renderActions()}
      </div>
    );
  },

  render () {
    const { allowedAccounts, scopable, descText } = this.props
    const filterListClasses = classNames('filter-v2-list', styles.filterList);

    if (this._isNested()) {
      return this._renderList();
    } else {
      return (
        <div className={filterListClasses}>
          { scopable &&
            <h2>Create <ScopeDropdown allowedAccounts={allowedAccounts} scope={this.props.filter.getScope()} onChange={this._onScopeChange} /></h2> }
          <p>{ descText }</p>
          {this._renderOperator()}
          {this._renderList()}
        </div>
      );
    }
  }
});

export default FilterListEditor;
