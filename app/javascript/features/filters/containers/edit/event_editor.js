import api from 'api';
import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { curry, orderBy, debounce } from 'lodash';
import EventEditor from 'features/filters/components/edit/event_editor';
import { FREQUENCIES } from 'features/filters/constants/index';

@observer
class EventEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {};

  _handleUpdate = (key, { value }) => {
    const { filter } = this.props;

    filter.update({ [key]: value });
  };

  _handleChangeFrequencyValue = ({ target: { value } }) => {
    const { filter } = this.props;
    const coerced = parseInt(value, 10) || 0;
    const bounded = Math.max(0, coerced);

    filter.update({ frequencyValue: bounded });
  };

  _alphabetize = (items) =>
    orderBy(items, (event) => event.name.toLowerCase(), 'asc');

  _fetchEvents = debounce((inputText, callback) => {
    let url = '/app/event_list';
    if (inputText) url += `?q=${inputText}`;

    api.get(url).then((events) =>
      callback(
        this._alphabetize(events).map((event) => ({
          value: event.name,
          label: event.name,
        }))
      )
    );
  }, 500);

  render() {
    const { filter } = this.props;
    const curriedUpdate = curry(this._handleUpdate);

    return (
      <EventEditor
        events={this._fetchEvents}
        frequencies={FREQUENCIES}
        event={filter.event}
        negate={filter.negate}
        frequencyOccurrence={filter.frequencyOccurrence}
        frequencyValue={filter.frequencyValue}
        dateRange={filter.dateRange}
        onChangeEvent={curriedUpdate('event')}
        onChangeNegate={curriedUpdate('negate')}
        onChangeFrequencyOccurrence={curriedUpdate('frequencyOccurrence')}
        onChangeFrequencyValue={this._handleChangeFrequencyValue}
      />
    );
  }
}

export default EventEditorContainer;
