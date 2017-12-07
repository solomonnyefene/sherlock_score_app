import PropTypes from 'prop-types';
import classNames from 'classnames';
import $ from 'jquery';
import _ from 'underscore';
import { Collection } from 'backbone';
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import SearchController from 'util/search_controller';
import Keycodes from 'util/keycodes';
import SearchHighlighter from 'util/search_highlighter';
import NewButton from './new_button';
import ButtonList from './button_list';

import styles from './picker_list.scss';

const DEFAULT_GROUP = {
  key: '__default',
  name: ''
};

const renderItemName = (item, { labelField, defaultLabel, emptyLabel, formatter }, searchHighlighter) => {
  let name;
  if (item && _.isFunction(item.get)) {
    name = item.get(labelField);
  }

  if (!name) {
    name = item ? _.result(item, labelField) : defaultLabel;
  }

  if (name && searchHighlighter) {
    name = searchHighlighter.highlight(name);
  }

  if (formatter) {
    return formatter(name);
  } else if (!name) {
    return <em>{emptyLabel}</em>;
  } else {
    return name;
  }
};

const renderItemNamePlate = (item, props, searchHighlighter) => {
  const name = renderItemName(item, props, searchHighlighter);

  if (props.nameComponent) {
    const FormatComponent = props.nameComponent;
    return <FormatComponent item={item} name={name} />;
  } else {
    return name;
  }
};

/*
 * PickerList
 *
 * PickerList has two primary implementations. Mode-specific properties are
 * documented below
 *
 * Single selection
 * ---
 * The more common implementation, you'll use a handful of props to bubble item
 * selections up to the concerned component
 *
 * Single mode props:
 * - items (Array or Backbone.Collection)
 *   Collection of items to be available
 *
 * - selectedItem (Object or Backbone.Model)
 *   the parent component is responsible for telling the picker which item is
 *   currently selected
 *
 * - onSelectResult (function (item))
 *   callback for when an item is selected in the picker
 *
 *
 * Multiple selection
 * ---
 *
 * Multi mode props:
 * - multiple (Bool)
 *   specifies that this is a multiple item picker
 *
 * - items (Array or Backbone.Collection)
 *   Collection of items to be available
 *
 * - selectedItems (Array)
 *   the parent component is responsible for telling the picker which items are
 *   currently selected. Will supersede selectedItem for determining active items
 *
 * - onSelectResult (function (item))
 *   callback for when an item is selected in the picker. can fire for already
 *   selected items and it is the parent's responsibility to handle the action
 *
 * - onToggleResults(function(array items, bool mode))
 *   callback for when either the 'select' or 'deselect' toggle is clicked
 *   the mode bool specifies whether it is select (true) or deselect (false)
 *   the array returned will contain all items visible at the time the button
 *   was clicked
 *
 * - onUpdate (function ())
 *   Fires when a user clicks the update button
 *
 * - onCancel (function ())
 *   Fires when a user clicks the cancel button
 */

class PickerList extends Component {
  static renderItemName = renderItemName;
  static renderItemNamePlate = renderItemNamePlate;

  static propTypes = {
    multiple: PropTypes.bool.isRequired,
    multipleLimit: PropTypes.number,
    keyField: PropTypes.string,
    labelField: PropTypes.string,
    hiddenItems: PropTypes.array,
    groups: PropTypes.array,
    emptyLabel: PropTypes.string,
    formatter: PropTypes.func,
    defaultLabel: PropTypes.string,
    noResultsLabel: PropTypes.string,
    selectText: PropTypes.string,
    deselectText: PropTypes.string,
    showSearch: PropTypes.bool,
    items: PropTypes.oneOfType([
      PropTypes.array,
      PropTypes.instanceOf(Collection)
    ]),
    selectedItem: PropTypes.oneOfType([
      PropTypes.object,
      PropTypes.string
    ]),
    selectedItems: PropTypes.array,
    onSelectResult: PropTypes.func,
    onToggleResults: PropTypes.func
  };

  static defaultProps = {
    multiple: false,
    keyField: 'id',
    labelField: 'name',
    hiddenItems: [],
    groups: [],
    emptyLabel: 'Empty',
    formatter: null,
    defaultLabel: 'No item selected',
    noResultsLabel: 'No results found.',
    selectText: 'Select Visible',
    deselectText: 'Deselect Visible',
    showSearch: true,
    onUpdate: _.noop,
    onCancel: _.noop
  };

  state = {
    focusedItem: null
  };

  componentWillMount () {
    const { items, groups } = this.props;

    this._searchHighlighter = new SearchHighlighter(this._highlightSearchResult);
    items && this._itemsChanged(items);
    groups && this._groupsChanged(groups);
  }

  componentWillReceiveProps (nextProps) {
    const { items, groups } = this.props;

    if (nextProps.items !== items) {
      this._itemsChanged(nextProps.items);
    }

    if (nextProps.groups !== groups) {
      this._groupsChanged(nextProps.groups);
    }
  }

  _searchController (name) {
    let searchController;
    const searchParams = { textField: this.props.labelField };

    if (!this._searchControllers) {
      this._searchControllers = {};
    }

    searchController = this._searchControllers[name];
    if (!searchController) {
      if (name !== DEFAULT_GROUP.key) {
        searchParams.searchPrefix = name;
      }

      searchController = this._searchControllers[name] =
        new SearchController([], searchParams);
    }

    return searchController;
  }

  _defaultSearchController () {
    return this._searchController(DEFAULT_GROUP.key);
  }

  _updateGroupItems (name, items) {
    this._searchController(name).setItems(items);
  }

  _itemsChanged (items) {
    const state = {};

    this._updateGroupItems(DEFAULT_GROUP.key, items);

    this._addGroupResultsToState(state, DEFAULT_GROUP.key);

    this.setState(state);
  }

  _groupsChanged (groups) {
    let state;

    groups.forEach(({ key, items }) => this._updateGroupItems(key, items));

    state = this._stateForGroups(groups);
    this.setState(state);
  }

  _stateForGroups (groups) {
    const state = {};

    groups.forEach(({ key }) => this._addGroupResultsToState(state, key));

    return state;
  }

  _addGroupResultsToState (state, groupName) {
    const { filter } = this.props;
    let items;
    const searchController = this._searchController(groupName);
    const itemsName = this._groupItemsName(groupName);

    searchController.setSearch(this._searchText);
    items = searchController.getArrangedItems();

    if (_.isFunction(filter)) {
      items = _.filter(items, filter);
    }

    state[itemsName] = items;
  }

  _valueForItem (item) {
    return item[this.props.keyField];
  }

  _groupItemsName (name) {
    return `${name}Items`;
  }

  _groupItems (name) {
    return this.state[this._groupItemsName(name)];
  }

  _groupNames (groups = this.props.groups) {
    return _.pluck(groups, 'key').concat(DEFAULT_GROUP.key);
  }

  _flattenedItems () {
    const groupNames = this._groupNames();
    const groupItems = groupNames.map(name => this._groupItems(name));

    return _.flatten(groupItems);
  }

  setSelection (item) {
    const { onChange } = this.props;
    if (_.isFunction(onChange)) {
      onChange(item);
    }
  }

  selectKey (key) {
    const item = _.find(this._flattenedItems(), item =>
      key === this._valueForItem(item)
    );

    if (item) {
      this.setSelection(item);
      return item;
    }
  }

  toggle (event) {
    this.refs.popup.toggle(event);
  }

  open () {
    this.refs.popup.open();
  }

  onOpen () {
    this.$search.focus();

    const $selectedItem = this.$el.find('.selected');
    this._scrollSelectionIntoView($selectedItem);
  }

  close () {
    this.$search.val('');
    this.setSearch('');
  }

  onClose () {
    this.setState({
      focusedItem: null
    });
  }

  componentDidMount () {
    this.$el = $(ReactDOM.findDOMNode(this));
    this._scrollToHighlightedItem();
  }

  componentDidUpdate () {
    this._scrollToHighlightedItem();
  }

  _scrollSelectionIntoView ($selection) {
    if ($selection.length) {
      const { top } = $selection.position();
      const scrollTop = this.scroller().scrollTop();

      this.scroller().scrollTop(scrollTop + top);
    }
  }

  scroller () {
    return this.$scroller || $([]);
  }

  _scrollToHighlightedItem () {
    const $highlighted = this.$el.find('.highlighted');
    const $selected = this.$el.find('.selected');
    const $scrollToItem = $($highlighted[0] || $selected[0]);

    if (this._moveToSelection && $scrollToItem.length === 1) {
      this._moveToSelection = false;
      this._scrollSelectionIntoView($scrollToItem);
    } else if (this._scrollToTop) {
      this._scrollToTop = false;
      this.scroller().scrollTop(0);
    }
  }

  setSearch (search) {
    let state;

    this._searchText = search;
    this._searchHighlighter.setSearch(search);

    state = this._stateForGroups(this.props.groups);
    this._addGroupResultsToState(state, DEFAULT_GROUP.key);

    this.setState(state);
  }

  resetSearch () {
    this.$search.val('');
    this._searchChanged();
  }

  _highlightSearchResult (match, index) {
    return <strong key={index}>{match}</strong>;
  }

  _searchChanged () {
    this.setSearch(this.$search.val());
  }

  _renderItemAction (item, { title, onClick, label }) {
    return (
      <li
        key={title}
        className="picker-results--action"
        title={`${title} ${this._renderItemName(item, false)}`}
        onClick={event => onClick(item, event)}
      >
        {label}
      </li>
    );
  }

  _renderItemActions (item) {
    const { itemActions } = this.props;
    return (
      <ul className="picker-results--action-list">
        {itemActions.map(action => this._renderItemAction(item, action))}
      </ul>
    );
  }

  _isSelectedItem (item) {
    const { keyField, selectedItem, selectedItems } = this.props;
    const checkableItems = _.compact(selectedItems || [selectedItem]);
    return _.some(checkableItems, toCheck => item[keyField] === toCheck[keyField]);
  }

  _isAtMultipleSelectionLimit () {
    const { selectedItems, multipleLimit } = this.props;
    return multipleLimit && selectedItems && selectedItems.length >= multipleLimit;
  }

  _isHighlightedItem (item) {
    const { keyField } = this.props;
    const { focusedItem } = this.state;
    return focusedItem && item[keyField] === focusedItem[keyField];
  }

  _isCalloutItem (item) {
    const { calloutList, keyField } = this.props;
    return calloutList && _.contains(calloutList, item[keyField]);
  }

  _classNameForItem (item) {
    const { itemActions } = this.props;
    const isSelected = this._isSelectedItem(item);

    return classNames('picker-result', {
      'selected': isSelected,
      'unselected': !isSelected,
      'highlighted': this._isHighlightedItem(item),
      'callout': this._isCalloutItem(item),
      'picker-result-actionable': _.isArray(itemActions)
    });
  }

  _renderItemName (item, highlight) {
    return renderItemName(item, this.props, highlight && this._searchText && this._searchHighlighter);
  }

  _renderItemNamePlate (item, highlight) {
    return renderItemNamePlate(item, this.props, highlight && this._searchText && this._searchHighlighter);
  }

  _clickResult (event) {
    const targetItem = $(event.target).closest('li[data-key]');

    if (targetItem.length === 1) {
      const item = this.selectKey(targetItem.data('key'));

      if (item && this.props.onSelectResult) {
        this.props.onSelectResult(item, event);
      }
    }
  }

  _mouseOverResult (event) {
    if (this.props.onMouseOverResult) {
      const targetItem = $(event.target).closest('li[data-key]');

      if (targetItem.length === 1) {
        const item = this.selectKey(targetItem.data('key'));

        if (item) {
          this.props.onMouseOverResult(item, event);
        }
      }
    }
  }

  _keyDown (event) {
    switch (event.keyCode) {
      case Keycodes.ESC:
        this.close();
        break;

      case Keycodes.DOWN_ARROW:
        this._moveSelection(1);
        event.preventDefault();
        break;

      case Keycodes.UP_ARROW:
        this._moveSelection(-1);
        event.preventDefault();
        break;

      case Keycodes.ENTER:
        if (this.state.focusedItem) {
          this.setSelection(this.state.focusedItem);

          if (this.props.onSelectResult) {
            this.props.onSelectResult(this.state.focusedItem, event);
          }
        }
        break;

      case Keycodes.LEFT_ARROW:
      case Keycodes.RIGHT_ARROW:
        // don't scroll to top for these events
        break;

      default:
        this._scrollToTop = true;
        break;
    }
  }

  _moveSelection (delta) {
    const selectedIndex = this._getFocusedIndex();
    const numItems = this._flattenedItems().length;
    let nextIndex = selectedIndex + delta;

    if (nextIndex < 0) {
      nextIndex = numItems - 1;
    } else if (nextIndex >= numItems) {
      nextIndex = 0;
    }

    this._moveToSelection = true;
    this.setFocusedIndex(nextIndex);
  }

  setFocusedIndex (index) {
    const items = this._flattenedItems();

    if (index < 0 || index >= items.length) {
      index = 0;
    }

    this.setState({
      focusedItem: items[index]
    });
  }

  focusSearch () {
    this.$search.focus();
  }

  _getFocusedIndex () {
    const { selectedItem } = this.props;
    const { focusedItem } = this.state;
    let focusedIndex = _.indexOf(this._flattenedItems(), focusedItem);

    if (focusedIndex === -1) {
      focusedIndex = _.indexOf(this._flattenedItems(), selectedItem);
    }

    return focusedIndex;
  }

  _renderCheckbox (item) {
    return (
      <div className={styles.checkbox}>
        <input type='checkbox' readOnly checked={this._isSelectedItem(item)} />
      </div>
    );
  }

  _renderGroupItem (item) {
    const { itemActions, multiple } = this.props;
    const hasActions = _.isArray(itemActions);
    const key = this._valueForItem(item);
    const name = this._renderItemName(item, false);
    const namePlate = this._renderItemNamePlate(item, true);

    return (
      <li title={name} className={this._classNameForItem(item)} key={key} data-key={key}>
        { multiple && this._renderCheckbox(item) }
        <span className="picker-list-text">{namePlate}</span>
        {hasActions && this._renderItemActions(item)}
      </li>
    );
  }

  _renderGroup ({ key, name }) {
    const items = (this._groupItems(key) || []).slice(0, 500);
    const { onMouseOut = _.noop } = this.props;

    if (!items.length) {
      return;
    }

    return (
      <div key={key} className="picker-results-group">
        {name && <span className="picker-results-title">{name}</span>}
        <ul
          className="picker-results"
          onMouseOver={e => this._mouseOverResult(e)}
          onMouseOut={e => onMouseOut(e)}
        >
          {items.map(item => this._renderGroupItem(item))}
        </ul>
      </div>
    );
  }

  _renderMultiSelect () {
    const { onToggleResults, selectText, deselectText } = this.props;

    const options = [
      {
        text: selectText,
        onClick: () => onToggleResults(this._flattenedItems(), true)
      },
      {
        text: deselectText,
        onClick: () => onToggleResults(this._flattenedItems(), false)
      }
    ];

    return (
      <ul className={styles.multiselectContainer}>
        {options.map(({ text, onClick }) =>
          <li key={text} className={styles.multiselectOption} onClick={onClick}>
            {text}
          </li>
        )}
      </ul>
    );
  }

  _renderMultiLimit () {
    const { multipleLimit, selectedItems = [] } = this.props;
    const remaining = Math.max(0, multipleLimit - selectedItems.length);
    const message = remaining ? `Select up to ${multipleLimit}` : `Selected ${selectedItems.length}`;

    return (
      <div className={styles.multiLimitContainer}>
        <strong>{message}</strong>
        <span className={styles.multiLimitRemaining}>({remaining} remaining)</span>
      </div>
    );
  }

  _renderSaveBar () {
    const { onCancel, onUpdate, selectedItems } = this.props;
    const disabled = !selectedItems || !selectedItems.length;

    return (
      <ButtonList className={styles.saveContainer}>
        <NewButton theme='linkMuted' onClick={() => onCancel()}>
          Cancel
        </NewButton>
        <NewButton disabled={disabled} theme='success' onClick={onUpdate}>
          Update
        </NewButton>
      </ButtonList>
    );
  }

  render () {
    const { groups, multiple, multipleLimit, noResultsLabel, onToggleResults, showSearch, searchPlaceholder } = this.props;
    const flattenedItems = this._flattenedItems();
    const display = showSearch ? 'block' : 'none';
    const hasResults = !!flattenedItems.length;
    const showToggle = multiple && onToggleResults && hasResults;
    const showMultipleLimit = multiple && hasResults && multipleLimit;

    const containerClasses = classNames('picker-container', {
      [styles.atMultipleLimit]: this._isAtMultipleSelectionLimit()
    });

    return (
      <div className="picker-contents">
        <div className="picker-matcher" style={{ display }}>
          <input
            className="small"
            onKeyDown={e => this._keyDown(e)}
            ref={el => this.$search = $(el)}
            type="text"
            onChange={() => this._searchChanged()}
            placeholder={searchPlaceholder}
          />
        </div>
        {showToggle && this._renderMultiSelect()}
        {showMultipleLimit && this._renderMultiLimit()}
        {
          hasResults ?
          <div
            className={containerClasses}
            ref={el => this.$scroller = $(el)}
            onClick={e => this._clickResult(e)}
            style={{ position: 'relative' }}
          >
            {groups.map(group => this._renderGroup(group))}
            {this._renderGroup(DEFAULT_GROUP)}
          </div>
          :
          <p ref="noResults" className="no_results">{noResultsLabel}</p>
        }
        {multiple && this._renderSaveBar()}
      </div>
    );
  }
}

export default PickerList;
