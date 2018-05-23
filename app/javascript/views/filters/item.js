import PropTypes from 'prop-types';
import _ from 'underscore';
import React from 'react';
import createReactClass from 'create-react-class'
import Picker from 'components/core/picker';
import Focusable from 'components/focusable';
import FilterOptions from './filter_options';
import filterEditorMixin from './editors/filter_editor_mixin';
import EventEditor from './editors/event_editor';
import PopulationEditor from './editors/population_editor';
import PropertyEditor from './editors/property_editor';
import ScoreEditor from './editors/score_editor';
import ItemDetails from './item_details';
import classNames from 'classnames';

const FILTER_TYPES = [
  {
    key: 'did_event',
    type: 'event',
    group: 'Events',
    name: 'Has done event',
    negate: false,
    editor: EventEditor,
    scopes: ["user", "account"]
  },
  {
    key: 'did_not_do_event',
    type: 'event',
    group: 'Events',
    name: 'Has NOT done event',
    negate: true,
    editor: EventEditor,
    scopes: ["user", "account"]
  },
  {
    key: 'has_prop',
    type: 'property',
    group: 'Traits',
    name: 'Has trait',
    negate: false,
    editor: PropertyEditor,
    scopes: ["user", "account"]
  },
  {
    key: 'does_not_have_prop',
    type: 'property',
    group: 'Traits',
    name: 'Does NOT have trait',
    negate: true,
    editor: PropertyEditor,
    scopes: ["user", "account"]
  },
  {
    key: 'has_group_trait',
    type: 'group_trait',
    group: 'Traits',
    name: 'Has group trait',
    negate: false,
    editor: PropertyEditor,
    scopes: ["user"]
  },
  {
    key: 'does_not_have_group_trait',
    type: 'group_trait',
    group: 'Traits',
    name: 'Does NOT have group trait',
    negate: true,
    editor: PropertyEditor,
    scopes: ["user"]
  },
  {
    key: 'signed_up_at',
    type: 'signed_up_at',
    group: 'Traits',
    name: 'Signed up at',
    negate: false,
    scopes: ["user"]
  },
  {
    key: 'has_score',
    type: 'score',
    group: 'Score',
    name: 'Has score',
    negate: false,
    editor: ScoreEditor,
    scopes: ["user", "account"]
  },
  {
    key: 'score_trend_increase',
    type: 'score_trend',
    group: 'Score',
    name: 'Has score increase',
    negate: false,
    editor: ScoreEditor,
    scopes: ["user"]
  },
  {
    key: 'score_trend_decrease',
    type: 'score_trend',
    group: 'Score',
    name: 'Has score decrease',
    negate: true,
    editor: ScoreEditor,
    scopes: ["user"]
  },
];

const FilterItem = createReactClass({
  mixins: [
    filterEditorMixin('scopes', 'type', 'negate')
  ],

  getInitialState () {
    return {
      editing: !!this.props.focusOnMount
    };
  },

  getDefaultProps () {
    return {
      options: FilterOptions.DEFAULT,
      allowBlur: () => true,
      allowFocus: () => true
    };
  },

  _edit () {
    this.setState({
      editing: true
    });
  },

  _finishEditing () {
    this.setState({
      editing: false
    });
  },

  _typeOptions () {
    const { filter, options } = this.props;
    const { type: selectedType } = this.state;
    const selectedScope = filter.getScope()

    return _.select(FILTER_TYPES, function (filterType) {
      const { scopes, type } = filterType;
      if (selectedType === type) {
        return true;
      }

      if (!scopes.includes(selectedScope)) {
        return false
      }

      return _.contains(options.filterTypes, type);
    });
  },

  _getSelectedType () {
    return _.findWhere(this._typeOptions(), {
      type: this.state.type,
      negate: !!this.state.negate
    });
  },

  _changedType (option) {
    this._setFilterProps({
      scopes: option.scopes,
      type: option.type,
      negate: option.negate
    });
  },

  _renderType () {
    const { options } = this.props;
    const { readOnly } = this._getSelectedType();
    let typeOptions = this._typeOptions();

    if (readOnly || !FilterOptions.showMixin(options, 'type')) {
      return;
    }

    if (!options.negation) {
      typeOptions = _.where(typeOptions, { negate: false });
    }

    if (this.state.editing) {
      const groupedOptions = _.groupBy(typeOptions, 'group');
      const groupedTypes = _.map(groupedOptions, function (items, group) {
        return {
          name: group,
          key: group,
          items
        };
      });

      return (
        <div className="filter-view--mixin">
          <Picker
            containerClass="kms-picker-container filter-condition--picker-container"
            groups={groupedTypes}
            keyField="key"
            labelField="name"
            showSearch={false}
            selectedItem={this._getSelectedType()}
            onChange={this._changedType}
          />
        </div>
      );
    } else {
      return <span>{this._getSelectedType().name} </span>;
    }
  },

  _renderEditor () {
    const selectedType = this._getSelectedType();

    if (selectedType && selectedType.editor) {
      const Editor = selectedType.editor;

      return (
        <Editor {...this.props} editing={this.state.editing} />
      );
    }
  },

  render () {
    const { allowBlur, allowFocus, editable, filter, focusOnMount, number } = this.props;
    const { editing } = this.state;
    const { readOnly } = this._getSelectedType();

    const itemClasses = classNames('filter-v2--condition', {
      'filter-v2--condition-editable': editable,
      'filter-v2--condition-editing': editing
    });

    const item = (
      <div className="filter-v2--condition-container">
        {number && (
          <span className="filter-v2--condition-number">{number}</span>
        )}
        <div className={classNames(itemClasses)}>
          <ItemDetails {...this.props} editing={editing}>
            {this._renderType()}
            {this._renderEditor()}
          </ItemDetails>
        </div>
      </div>
    );

    return (
      <div>
        {(readOnly || !editable) ? item :
          <Focusable
            ref="focusable"
            focusId={filter.cid}
            focusOnMount={focusOnMount}
            onFocus={allowFocus(filter) && this._edit}
            beforeBlur={() => { filter.treeChanged(); return true }}
            onBlur={() => allowBlur(filter) && this._finishEditing()}
          >
            {item}
          </Focusable>}
      </div>
    );
  }
});

export default FilterItem;
