import AsyncSelect from 'react-select/async';
import DatePicker from 'features/date_picker/containers/date_picker';
import PropTypes from 'prop-types';
import React from 'react';
import Select from 'react-select';
import { noop, find } from 'lodash';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { pluralize } from 'util/format';

import styles from 'features/filters/components/edit/event_editor.module.scss';

const NEGATES = [
  { label: 'Did event', value: false },
  { label: 'Did not do event', value: true },
];

const EventEditor = (props) => {
  const {
    events,
    event,
    onChangeEvent,
    frequencies,
    frequencyOccurrence,
    frequencyValue,
    onChangeFrequencyValue,
    onChangeFrequencyOccurrence,
    dateRange,
    negate,
    onChangeNegate,
  } = props;
  const value = { label: event, value: event };
  const frequency = find(frequencies, { value: frequencyOccurrence });
  const negateValue = find(NEGATES, { value: negate });

  return (
    <div>
      <div className={styles.field}>
        <Select
          options={NEGATES}
          value={negateValue}
          onChange={onChangeNegate}
        />
      </div>
      <div className={styles.field}>
        <AsyncSelect
          cacheOptions
          defaultOptions
          loadOptions={events}
          defaultValue={value}
          onChange={onChangeEvent}
        />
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
            value={`${frequencyValue}`}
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
  events: PropTypes.func.isRequired,
  event: PropTypes.string.isRequired,
  negate: PropTypes.bool,
  onChangeNegate: PropTypes.func,
  onChangeEvent: PropTypes.func,
  frequencies: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ),
  frequencyOccurrence: PropTypes.string.isRequired,
  frequencyValue: PropTypes.number.isRequired,
  onChangeFrequencyValue: PropTypes.func,
  onChangeFrequencyOccurrence: PropTypes.func,
  dateRange: MobxTypes.observableObject.isRequired,
};

EventEditor.defaultProps = {
  negate: false,
  onChangeNegate: noop,
  onChangeEvent: noop,
  onChangeFrequencyOccurrence: noop,
  onChangeFrequencyValue: noop,
};

export default observer(EventEditor);
