import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { findWhere } from 'underscore';
import Select from 'components/core/select';
import FrequencyValueEditor from './frequency_value_editor';
import BackboneConnections from 'higher_orders/backbone_connections';

const OCCURRENCES = [
  { key: 'at_least', name: 'at least' },
  { key: 'at_most', name: 'at most' },
  { key: 'exactly', name: 'exactly' }
];
const FIRST_TIME_EVER = { key: 'first_ever', name: 'first time ever' };
const VALUE_EDITORS = {
  at_least: FrequencyValueEditor,
  at_most: FrequencyValueEditor,
  exactly: FrequencyValueEditor,
  first_ever: () => <div/>
};

/**
 * The Frequency Editor is the dropdown AND numeric field to select
 * frequencyOccurrence and frequencyValue, where frequencyOccurrence is
 * `at_least`, `at_most`, or `exactly`, and frequencyValue is some # of times.
 *
 * It also provides the "first time ever" option when the option is enabled
 * through via filter options.  When selected, this option sets the
 * "firstEver" attribute on the model to be true.
 **/
class FrequencyOccurrenceEditor extends Component {
  static propTypes = {
    filter: PropTypes.object.isRequired,
    editing: PropTypes.bool.isRequired,
    showFirstEver: PropTypes.bool
  };

  _getOccurrences () {
    const { showFirstEver } = this.props;
    const occurrences = [...OCCURRENCES];

    if (showFirstEver) {
      occurrences.push(FIRST_TIME_EVER);
    }

    return occurrences;
  }

  _setFrequencyOccurrence ({ key }) {
    const { filter } = this.props;

    if (key === 'first_ever') {
      filter.set({ firstEver: true });
    } else {
      filter.unset('firstEver');
      filter.set({ frequencyOccurrence: key });
    }
  }

  _getValue () {
    const { filter, showFirstEver } = this.props;

    if (showFirstEver && filter.get('firstEver')) {
      return FIRST_TIME_EVER.key;
    } else {
      return filter.get('frequencyOccurrence');
    }
  }

  _currentOccurrence () {
    const occurrences = this._getOccurrences();
    const key = this._getValue();

    return findWhere(occurrences, { key });
  }

  _renderEditingState () {
    const { filter, editing } = this.props;
    const value = this._getValue();
    const options = this._getOccurrences();
    const ValueEditor = VALUE_EDITORS[value];

    return (
      <div className="filter-view--mixin">
        <Select
          containerClass="kms-select-container"
          options={options}
          value={value}
          onChange={value => this._setFrequencyOccurrence(value)}
        />
        <ValueEditor filter={filter} editing={editing} />
      </div>
    );
  }

  _renderDescription () {
    const { key, name } = this._currentOccurrence();
    const { filter, editing } = this.props;
    const ValueEditor = VALUE_EDITORS[key];

    return (
      <span>
        {`${name}`}&nbsp;
        <ValueEditor filter={filter} editing={editing} />
      </span>
    );
  }

  render () {
    const { editing } = this.props;

    return editing ? this._renderEditingState() : this._renderDescription();
  }
}

export default BackboneConnections([
  {
    propName: 'filter',
    props: ['frequencyOccurrence', 'firstEver'],
    full: true
  }
], FrequencyOccurrenceEditor);
