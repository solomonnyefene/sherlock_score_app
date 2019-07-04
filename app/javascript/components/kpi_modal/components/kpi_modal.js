import React from 'react';
import PropTypes from 'prop-types';
import OutsideClickHandler from 'react-outside-click-handler';

import styles from './kpi_modal.module.scss';
import Popup from 'components/popup';
import Kpi from 'components/kpi';

class KpiModal extends React.Component {
  static propTypes = {
    open: PropTypes.bool,
    kpi: PropTypes.object.isRequired,
    closeModal: PropTypes.func.isRequired,
  };

  static defaultProps = {
    open: false,
  };

  render () {
    const {
      kpi,
      open,
      closeModal,
    } = this.props;

    return (
      <Popup open={open}>
        <div className={styles.popupWrapper}>
          <div className={styles.popupContainer}>
            <OutsideClickHandler onOutsideClick={closeModal}>
              <Kpi
                modal
                kpis={[kpi]}
                activeKpi={0}
              />
            </OutsideClickHandler>
          </div>
        </div>
      </Popup>
    );
  }
}

export default KpiModal;
