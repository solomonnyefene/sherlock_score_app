import React from 'react';
import PropTypes from 'prop-types';
import OutsideClickHandler from 'react-outside-click-handler';

import Kpi from 'features/dashboard/components/kpi';

class KpiModal extends React.Component {
  static propTypes = {
    open: PropTypes.bool,
    kpi: PropTypes.object.isRequired,
  };

  static defaultProps = {
    open: false,
  };

  state = {
    open: false,
  };

  componentDidMount () {
    const {
      open,
    } = this.props;

    this.setState({
      open: open || false,
    });
  }

  render () {
    const {
      open,
    } = this.state;

    const {
      kpi,
    } = this.props;

    return (
      <Popup open={open}>
        <div className={styles.popupWrapper}>
          <div className={styles.popupContainer}>
            <OutsideClickHandler
              onOutsideClick={this.toggleExpandableModal}
            >
              <Kpi
                modal
                // activeKpi={0}
                kpis={[kpi]}
              />
            </OutsideClickHandler>
          </div>
        </div>
      </Popup>
    );
  }
}

export default KpiModal;
