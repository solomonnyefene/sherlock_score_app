import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';

import styles from 'features/filters/components/edit/trend_editor.module.scss';

const NEGATE_OPTIONS = [
  { value: false, label: 'Score has increased by' },
  { value: true, label: 'Score has decreased by' }
];

export const COMPARE_TO_OPTIONS = [
  { value: null, label: 'vs last scoring period' },
  { value: 1, label: 'vs 1 day ago' },
  { value: 7, label: 'vs 7 days ago' },
  { value: 30, label: 'vs 30 days ago' }
];

const TrendEditor = ({
  negate,
  compareTo,
  onChangeNegate,
  onChangeCompareTo,
  children
}) => {
  const negateValue = find(NEGATE_OPTIONS, { value: negate });

  const compareToValue = find(COMPARE_TO_OPTIONS, { value: compareTo || null });

  return (
    <div>
      <div className={styles.field}>
        <Select
          options={NEGATE_OPTIONS}
          value={negateValue}
          onChange={onChangeNegate}
        />
      </div>
      {children}
      <div className={styles.field}>
        <Select
          options={COMPARE_TO_OPTIONS}
          value={compareToValue}
          onChange={onChangeCompareTo}
        />
      </div>
    </div>
  );
};

TrendEditor.propTypes = {
  negate: PropTypes.bool.isRequired,
  compareTo: PropTypes.number,
  onChangeNegate: PropTypes.func,
  onChangeCompareTo: PropTypes.func,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  )
};

TrendEditor.defaultProps = {
  onChangeNegate: noop,
  onChangeCompareTo: noop
};

export default observer(TrendEditor);
