import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, curry, } from 'lodash';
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

  render () {
    const { filter, eventsStore } = this.props;
    const curriedUpdate = curry(this._handleUpdate);
    const events = eventsStore.events.alphabetize.map(event => ({
      value: event.id, label: event.name,
    }));

    return (
      <EventEditor
        events={events}
        frequencies={FREQUENCIES}
        event={filter.event}
        negate={filter.negate}
        frequencyOccurrence={filter.frequencyOccurrence}
        frequencyValue={filter.frequencyValue}
        dateRange={filter.dateRange}
        onChangeEvent={curriedUpdate('event')}
        onChangeNegate={curriedUpdate('negate')}
        onChangeEvent={curriedUpdate('frequencyOccurrence')}
        onChangeFrequencyValue={this._handleChangeFrequencyValue}
        onChangeFrequencyOccurrence={this._handleChangeFrequencyOccurrence}
      />
    );
  }
}

export default EventEditorContainer;
