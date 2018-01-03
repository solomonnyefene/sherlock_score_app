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
import ItemDetails from './item_details';
import classNames from 'classnames';

const FILTER_TYPES = [
  {
    key: 'did_event',
    type: 'event',
    group: 'Events',
    name: 'Has done event',
    negate: false,
    editor: EventEditor
  },
  {
    key: 'did_not_do_event',
    type: 'event',
    group: 'Events',
    name: 'Has NOT done event',
    negate: true,
    editor: EventEditor
  },
  {
    key: 'has_prop',
    type: 'property',
    group: 'Properties',
    name: 'Has property',
    negate: false,
    editor: PropertyEditor
  },
  {
    key: 'does_not_have_prop',
    type: 'property',
    group: 'Properties',
    name: 'Does NOT have property',
    negate: true,
    editor: PropertyEditor
  },
  {
    key: 'first_value',
    type: 'first_value',
    group: 'Properties',
    name: 'First value of property',
    negate: false,
    editor: PropertyEditor
  },
  {
    key: 'current_value',
    type: 'current_value',
    group: 'Properties',
    name: 'Current value of property',
    negate: false,
    editor: PropertyEditor
  },
  {
    key: 'in_population',
    type: 'population',
    group: 'Populations',
    featureFlag: 'segmentation',
    name: 'Is in population',
    negate: false,
    editor: PopulationEditor
  },
  {
    key: 'not_in_population',
    type: 'population',
    group: 'Populations',
    featureFlag: 'segmentation',
    name: 'Is NOT in population',
    negate: true,
    editor: PopulationEditor
  }
];

const FilterItem = createReactClass({
  mixins: [
    filterEditorMixin('type', 'negate')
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
    const { app } = this.context;
    const { options } = this.props;
    const { type: selectedType } = this.state;
    const account = app.getAccount();

    return _.select(FILTER_TYPES, function (filterType) {
      const { type, featureFlag } = filterType;

      if (selectedType === type) {
        return true;
      }

      if (featureFlag && !account.hasAccessToFeature(featureFlag)) {
        return false;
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
          <Picker.Picker
            containerClass="kms-picker-container filter-condition--picker-container"
            groups={groupedTypes}
            keyField="key"
            labelField="name"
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
            onBlur={allowBlur(filter) && this._finishEditing}
          >
            {item}
          </Focusable>}
      </div>
    );
  }
});

FilterItem.contextTypes = {
  app: PropTypes.object
};

export default FilterItem;
