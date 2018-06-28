import PropTypes from 'prop-types';
import React, { Component } from 'react';
import BaseModal from './base_modal';
import modalStyles from './modal.scss';
import styles from './exclude_modal.scss';

class ExcludeModal extends Component {
  static propTypes = {
    loading: PropTypes.bool,
    scope: PropTypes.string.isRequired,
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired
  };

  render () {
    const { loading, scope, onSubmit, onClose } = this.props;

    return (
      <BaseModal>
          <div>
            <div onClick={onClose} className={modalStyles.screen}></div>
            <div className={modalStyles.modal}>
              <button onClick={onClose} className={modalStyles.close}><i className="fas fa-times"></i></button>
              <div className={styles.container}>
              <h2 className={styles.header}>Exclude this { scope }?</h2>
              <p>By excluding this { scope }, they will not be included in your Sherlock scoring model.</p>
              <a className={styles.button} disabled={loading} onClick={onSubmit}>
                { loading ? 'Excluding...' : `Yes, exclude ${scope}` }
              </a>
              <a className={styles.cancel} onClick={onClose}>Cancel</a>
              </div>
            </div>
          </div>
      </BaseModal>
    );
  }
}

export default ExcludeModal;
