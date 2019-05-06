import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import lookup from 'decorators/simple_lookup';
import KpiModal from 'components/kpi_modal/components/kpi_modal';
import { eventOvertime } from 'components/kpi_modal/routes/helpers';

const path = ({ scope, entityId, eventId }) => {
  return eventOvertime({
    scope,
    entityId,
    eventId,
  });
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.entityId !== props.entityId)
  || (prevProps.eventId !== props.eventId)
);

@lookup({ path, shouldUpdate })
@observer
class KpiModalContainer extends React.Component {
  static propTypes = {
    scope: PropTypes.string.isRequired,
    entityId: PropTypes.string.isRequired,
    closeModal: PropTypes.func.isRequired,
    open: PropTypes.bool,
    lookup: PropTypes.object,
    eventId: PropTypes.number,
  };

  static defaultProps = {
    open: false,
    eventId: false,
  };

  render () {
    const {
      open,
      lookup,
      eventId,
      closeModal,
    } = this.props;

    if (Boolean(!eventId)) {
      return null;
    }

    return (
      <KpiModal
        open={open}
        kpi={{}}
        closeModal={closeModal}
      />
    );
  }
}

export default KpiModalContainer;
