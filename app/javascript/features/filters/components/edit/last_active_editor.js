import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import DatePicker from 'features/date_picker/containers/date_picker';

import styles from 'features/filters/components/edit/last_active_editor.module.scss';

const LastActiveEditor = ({ dateRange }) => {
  return (
    <div className={styles.field}>
      <DatePicker period={dateRange} />
    </div>
  );
};

LastActiveEditor.propTypes = {
  dateRange: MobxTypes.observableObject.isRequired,
};

LastActiveEditor.defaultProps = {

};

export default observer(LastActiveEditor);
