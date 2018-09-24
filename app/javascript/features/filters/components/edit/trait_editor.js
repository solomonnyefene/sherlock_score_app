import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import DatePicker from 'features/date_picker/containers/date_picker';

import styles from 'features/filters/components/edit/trait_editor.scss';

const TraitEditor = ({ traits, trait, onChangeTrait, dateRange, children }) => {
  const value = find(traits, { value: trait });

  return (
    <div>
      <div className={styles.field}>
        <Select options={traits} value={value} onChange={onChangeTrait} />
      </div>
      {children}
      <div className={styles.field}>
        <DatePicker period={dateRange} />
      </div>
    </div>
  );
};

TraitEditor.propTypes = {
  traits: PropTypes.arrayOf(PropTypes.shape({
    value: PropTypes.number.isRequired,
    label: PropTypes.string.isRequired,
  })),
  trait: PropTypes.number.isRequired,
  onChangeTrait: PropTypes.func,
  dateRange: MobxTypes.observableObject.isRequired,
};

TraitEditor.defaultProps = {
  onChangeTrait: noop,
};

export default observer(TraitEditor);
