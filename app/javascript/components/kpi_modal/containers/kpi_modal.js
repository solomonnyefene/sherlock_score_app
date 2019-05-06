import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import moment from 'moment';

import { titleize } from 'util/format';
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
    entityName: PropTypes.string,
  };

  static defaultProps = {
    open: false,
    lookup: {},
    eventId: false,
    entityName: null,
  };

  buildKpi = () => {
    const {
      lookup,
      entityName,
    } = this.props;

    const {
      name,
      over_time,
    } = lookup;

    const graph = Boolean(over_time)
      ? over_time.reverse().map(dataPoint => ({
        'Count': dataPoint.count,
        'Date': moment().subtract(dataPoint.days_ago, 'days').format('ll'),
      }))
      : [];

    const length = graph.length;
    const current = Boolean(length) ? graph[length - 1]['Count'] : 0;
    const previous = Boolean(length) && length > 6 ? graph[length - 6]['Count'] : 0;

    return {
      icon: 'calendar',
      dataKey: 'Count',
      title: `${titleize(name)} detail`,
      tooltip: `${titleize(name)}`,
      metric: current ? `${current}` : '-',
      description: entityName ? `Times done by ${titleize(entityName)}` : '',
      current,
      previous,
      graph,
    };
  };

  render () {
    const {
      open,
      eventId,
      closeModal,
    } = this.props;

    if (Boolean(!eventId)) {
      return null;
    }

    const kpi = this.buildKpi();

    return (
      <KpiModal
        open={open}
        kpi={kpi}
        closeModal={closeModal}
      />
    );
  }
}

export default KpiModalContainer;
