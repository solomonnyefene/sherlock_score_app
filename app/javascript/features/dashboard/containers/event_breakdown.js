import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import lookup from 'decorators/simple_lookup';
import EventBreakdown from 'features/dashboard/components/event_breakdown';
import Loading from 'components/loading';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/dashboard/events`;
};

@lookup({ path })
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
    const { scoresStore, lookup } = this.props;

    if (!lookup) {
      return <Loading />;
    }

    return (
      <EventBreakdown
        events={lookup.events}
        eventPath={this._eventPath}
      />
    );
  }
}

export default EventBreakdownContainer;
