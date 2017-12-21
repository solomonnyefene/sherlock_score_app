import React, { Component } from 'react';
import PopupButton from 'components/core/popup_button';
import MaterialIcon from 'material-icons-react';
import EditFilter from 'views/filters/edit';

import styles from './edit_filter_button.scss';

class EditFilterButton extends Component {
  render () {
    return (
      <PopupButton
        title={<MaterialIcon icon="settings" />}
        icon={false}
        buttonProps={{ theme: 'link' }}
        ref={component => this._popup = component}
      >
        <div className={styles.popupContainer}>
          <EditFilter />
        </div>
      </PopupButton>
    );
  }
}

export default EditFilterButton;
