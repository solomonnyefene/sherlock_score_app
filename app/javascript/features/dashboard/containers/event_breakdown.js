import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import EventBreakdown from 'features/dashboard/components/event_breakdown';
import LoadingTable from 'components/loading/table';

import styles from 'features/dashboard/components/event_breakdown.scss';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/events`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
class EventBreakdownContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
  };

  _eventPath = eventId => {
    const { scoresStore } = this.props;

    return `/scores/${scoresStore.currentScoreId}/activity/${eventId}`;
  };

  render () {
    const { lookup } = this.props;

    if (!lookup) {
      return <LoadingTable rows={1} columns={5} styles={styles} />;
    }

    return (
      <EventBreakdown
        {...this.props}
        events={lookup.events}
        eventPath={this._eventPath}
      />
    );
  }
}

export default EventBreakdownContainer;
