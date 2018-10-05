import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import DatePicker from 'features/date_picker/containers/date_picker';
import { pluralize } from 'util/format';

import styles from 'features/filters/components/edit/event_editor.scss';

const EventEditor = (props) => {
  const {
    events, event, onChangeEvent, frequencies, frequencyOccurrence,
    frequencyValue, onChangeFrequencyValue, onChangeFrequencyOccurrence,
    dateRange,
  } = props;
  const value = find(events, { value: event });
  const frequency = find(frequencies, { value: frequencyOccurrence });

  return (
    <div>
      <div className={styles.field}>
        <Select options={events} value={value} onChange={onChangeEvent} />
      </div>
      <div className={styles.field}>
        <Select
          options={frequencies}
          value={frequency}
          onChange={onChangeFrequencyOccurrence}
        />
        <div className={styles.times}>
          <input
            type="number"
            min="1"
            value={frequencyValue}
            onChange={onChangeFrequencyValue}
          />
          <span>{pluralize(frequencyValue, 'time')}</span>
        </div>
      </div>
      <div className={styles.field}>
        <DatePicker period={dateRange} />
      </div>
    </div>
  );
};

EventEditor.propTypes = {
  events: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.number.isRequired,
    label: PropTypes.string.isRequired,
  })),
  event: PropTypes.number.isRequired,
  onChangeEvent: PropTypes.func,
  frequencies: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })),
  frequencyOccurrence: PropTypes.string.isRequired,
  frequencyValue: PropTypes.number.isRequired,
  onChangeFrequencyValue: PropTypes.func,
  onChangeFrequencyOccurrence: PropTypes.func,
  dateRange: MobxTypes.observableObject.isRequired,
};

EventEditor.defaultProps = {
  onChangeEvent: noop,
  onChangeFrequencyOccurrence: noop,
  onChangeFrequencyValue: noop,
};

export default observer(EventEditor);
