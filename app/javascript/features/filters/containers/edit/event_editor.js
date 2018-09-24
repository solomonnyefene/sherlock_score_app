import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, } from 'lodash';
import EventEditor from 'features/filters/components/edit/event_editor';
import { NUMERIC_MODES, FREQUENCIES } from 'features/filters/constants/index';

const stores = {
  eventsStore: 'eventsStore',
};

@injectStores(stores)
@observer
class EventEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {

  };

  _handleChangeEvent = ({ value }) => {
    const { filter } = this.props;

    filter.update({ event: value });
  };

  _handleChangeFrequencyOccurrence = ({ value }) => {
    const { filter } = this.props;

    filter.update({ frequencyOccurrence: value });
  };

  _handleChangeFrequencyValue = ({ target: { value } }) => {
    const { filter } = this.props;
    const coerced = parseInt(value, 10) || 0;
    const bounded = Math.max(1, coerced);

    filter.update({ frequencyValue: bounded });
  };

  render () {
    const { filter, eventsStore } = this.props;
    const events = eventsStore.events.alphabetize.map(event => ({
      value: event.id, label: event.name,
    }));

    return (
      <EventEditor
        events={events}
        event={filter.event}
        onChangeEvent={this._handleChangeEvent}
        frequencies={FREQUENCIES}
        frequencyOccurrence={filter.frequencyOccurrence}
        frequencyValue={filter.frequencyValue}
        onChangeFrequencyValue={this._handleChangeFrequencyValue}
        onChangeFrequencyOccurrence={this._handleChangeFrequencyOccurrence}
        dateRange={filter.dateRange}
      />
    );
  }
}

export default EventEditorContainer;
