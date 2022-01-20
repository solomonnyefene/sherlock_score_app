import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';

import styles from 'features/filters/components/edit/trait_editor.module.scss';

const AMBITS = [
  { label: 'Active users', value: 'active' },
  { label: 'Active User Percentage', value: 'active_user_percentage' },
  { label: 'Total users', value: 'total' },
];

const CountEditor = ({ ambit, onChangeAmbit, children }) => {
  const value = find(AMBITS, { value: ambit });

  return (
    <div>
      <div className={styles.field}>
        <Select options={AMBITS} value={value} onChange={onChangeAmbit} />
      </div>
      {children}
    </div>
  );
};

CountEditor.propTypes = {
  ambit: PropTypes.string.isRequired,
  onChangeAmbit: PropTypes.func,
};

CountEditor.defaultProps = {
  onChangeAmbit: noop,
};

export default observer(CountEditor);
