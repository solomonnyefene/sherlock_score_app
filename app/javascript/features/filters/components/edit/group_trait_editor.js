import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import DatePicker from 'features/date_picker/containers/date_picker';

import styles from 'features/filters/components/edit/trait_editor.scss';

const NEGATES = [
  { label: 'Has trait', value: false, },
  { label: 'Does not have trait', value: true, },
];

const GroupTraitEditor = ({ traits, trait, negate, onChangeTrait, onChangeNegate, dateRange, children }) => {
  const value = find(traits, { value: trait });
  const negateValue = find(NEGATES, { value: negate })

  return (
    <div>
      <div className={styles.field}>
        <Select options={NEGATES} value={negateValue} onChange={onChangeNegate} />
      </div>
      <div className={styles.field}>
        <Select options={traits} value={value} onChange={onChangeTrait} />
      </div>
      {children}
    </div>
  );
};

GroupTraitEditor.propTypes = {
  negate: PropTypes.bool,
  traits: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.number.isRequired,
    label: PropTypes.string.isRequired,
  })),
  trait: PropTypes.number.isRequired,
  onChangeNegate: PropTypes.func,
  onChangeTrait: PropTypes.func,
};

GroupTraitEditor.defaultProps = {
  negate: false,
  onChangeNegate: noop,
  onChangeTrait: noop,
};

export default observer(GroupTraitEditor);
