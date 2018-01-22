import PropTypes from 'prop-types';
import React, { Component } from 'react';
import PopupButton from 'components/core/popup_button';
import MaterialIcon from 'material-icons-react';
import EditFilter from 'views/filters/edit';
import Filters from 'models/filters';

import styles from './edit_filter_button.scss';

class EditFilterButton extends Component {
  render () {
    const { product } = this.context;
    const filter = new Filters.parse({ type: 'and', operands: [] }, product);

    return (
      <PopupButton
        title={<button className={styles.filterButton}>Create segment</button>}
        icon={false}
        buttonProps={{ theme: 'link' }}
        ref={component => this._popup = component}
      >
        <div className={styles.popupContainer}>
          <EditFilter filter={filter} previewBeforeSaving editable />
        </div>
      </PopupButton>
    );
  }
}

EditFilterButton.contextTypes = {
  product: PropTypes.object.isRequired
};

export default EditFilterButton;
