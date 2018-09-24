import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';

import styles from 'features/filters/components/edit/trend_editor.scss';

const OPTIONS = [
  { value: false, label: 'Score has increased by' },
  { value: true, label: 'Score has decreased by' },
];

const TrendEditor = ({ negate, onChangeNegate, children }) => {
  const value = find(OPTIONS, { value: negate });

  return (
    <div>
      <div className={styles.field}>
        <Select
          options={OPTIONS}
          value={value}
          onChange={onChangeNegate}
        />
      </div>
      {children}
    </div>
  );
};

TrendEditor.propTypes = {
  negate: PropTypes.bool.isRequired,
  onChangeNegate: PropTypes.func,
  options: PropTypes.arrayOf(PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
  })),
};

TrendEditor.defaultProps = {
  onChangeNegate: noop,
  onChangeValue: noop,
};

export default observer(TrendEditor);
