import React from 'react';
import { debounce } from 'lodash';

import Api from '../../../api';
import Body from '../../../components/body';
import Event from './event';
import TextInput from '../../../components/core/text_input';
import currentProductStore from '../../current_product/store';
import theme from '../../../theme';
import { css } from '../../../components/styling';

// Public: Fetch a list of events that match a given search term.
//
//         We don't need get enough benefit from MobX here as this
//         list of events is unique to this component.
//
//         As a result we can simply make the API call and update
//         the state of this component with the response.
//
// scoreId - An Integer for the score identifier.
// q       - A String for the query to filter the events by.
//
// Return Array of Events
const fetchEvents = ({ productId = '', scoreId, q }) => {
  let url = `/app`;
  if (scoreId) {
    url += `/scores/${scoreId}`;
  } else {
    url += `/products/${productId}`;
  }
  url += '/event_list';
  if (q) url += `?q=${q}`;
  return Api.get(url);
};

// Public: A component that renders a list of events to be used when
//         creating or editing a scoring profile.
//
//         It handles its own state and data fetching in order to be
//         easier to maintain.
//
// events - An Array of events to be displayed. The event is expected
//          to be an object with the following keys:
//
//          :id       - A Number representing the unique identifier for the
//                      event. We use it to add/remove the event from as
//                      a weighting factor for a score.
//          :count    - A Number representing the number of times the
//                      event has been triggered.
//          :name     - A String for the event name.
//          :weighted - A Number representing a boolean of whether this
//                      event has been weighted or not.
//
// score  - A Score object representing the current scoring profile we are
//          viewing the events for.
//
// Return <React.Node>
class EventList extends React.Component {
  state = {
    events: this.props.events || [],
    uiState: 'loading',
    q: undefined
  };

  async componentDidMount() {
    if (!this.state.events.length) {
      const events = await fetchEvents({
        productId: currentProductStore.id,
        scoreId: this.props.score.id,
        q: this.state.q
      });
      this.setState({ events, uiState: 'data-ready' });
    } else {
      this.setState({ uiState: 'data-ready' });
    }
  }

  // Private: A function to peform the filtering of events based on
  //          the query supplied.
  //
  //          This function is triggered in response to user input. Given
  //          that it comes from a `TextInput` component, we don't want to
  //          make an API request for every key press. This would quickly
  //          overload the server and degrade performance.
  //
  //          Instead we are using the `debounce` function from lodash to
  //          only send API requests after the user has finished typing.
  //
  // q - A String to filter the events with.
  //
  // Returns null
  _handleSearch = debounce(q => {
    fetchEvents({ scoreId: this.props.score.id, q }).then(events => {
      this.setState({ events });
    });
  }, 400);

  updateEvent = ({ event, status }) => {
    const events = [...this.state.events];
    const index = events.findIndex(({ id }) => id === event.id);
    events[index] = { ...event, weighted: status };
    this.setState({ events });
  };

  onClick = event => () => {
    const { score } = this.props;

    if (score.events.includes(event.name)) {
      score.removeWeightedEvent(event.name);
      this.updateEvent({ event, status: false });
    } else if (score.hasCapacity) {
      analytics.track('Event added to Score', {
        eventName: event.name
      });
      score.addWeightedEvent({ event: event.name, weight: 1 });
      this.updateEvent({ event, status: true });
    }
  };

  render() {
    const {
      score: { hasCapacity }
    } = this.props;
    const { events, q, uiState } = this.state;

    if (uiState === 'loading') {
      return (
        <Body>Still waiting for your events. It won't be long now...</Body>
      );
    }

    return (
      <div
        css={{
          flex: '1',
          padding: '10px 0',
          transition: 'transform 100ms ease-in-out'
        }}
      >
        <TextInput
          css={{
            borderRadius: 2,
            border: `1px solid ${theme.colors.borderColor}`,
            fontSize: 14,
            marginBottom: 20,
            padding: 10,
            position: 'relative',
            top: -1,
            transition: 'all 200ms ease-in-out',
            width: '90%',

            '&::placeholder': {
              color: `${theme.colors.lightText}`
            }
          }}
          onChange={q => {
            this.setState({ q }, this._handleSearch(q));
          }}
          placeholder="Search events"
          value={q}
        />
        <ul css={{ margin: 0, padding: 0 }}>
          {events.map(event => (
            <Event
              count={event.count}
              disabled={!hasCapacity}
              key={`${event.id}-${event.weighted}`}
              name={event.name}
              onClick={this.onClick(event)}
              weighted={Boolean(event.weighted)}
            />
          ))}
        </ul>
      </div>
    );
  }
}

export default EventList;
