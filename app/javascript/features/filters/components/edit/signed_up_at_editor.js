import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import DatePicker from 'features/date_picker/containers/date_picker';

import styles from 'features/filters/components/edit/signed_up_at_editor.module.scss';

const SignedUpAtEditor = ({ dateRange }) => {
  return (
    <div className={styles.field}>
      <DatePicker period={dateRange} />
    </div>
  );
};

SignedUpAtEditor.propTypes = {
  dateRange: MobxTypes.observableObject.isRequired,
};

SignedUpAtEditor.defaultProps = {

};

export default observer(SignedUpAtEditor);
