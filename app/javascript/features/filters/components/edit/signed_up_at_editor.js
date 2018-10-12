import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { noop, find } from 'lodash';
import Select from 'react-select';
import DatePicker from 'features/date_picker/containers/date_picker';
import { pluralize } from 'util/format';

import styles from 'features/filters/components/edit/event_editor.scss';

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
