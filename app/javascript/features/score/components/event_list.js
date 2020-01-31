import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer } from 'mobx-react';

import Body from '../../../components/body';
import Event from './event';
import SearchController from '../../../util/search_controller';
import TextInput from '../../../components/core/text_input';
import { css } from '../../../components/styling';

@observer
class EventList extends Component {
  static propTypes = {
    atCapacity: PropTypes.bool,
    events: PropTypes.array.isRequired,
    onClick: PropTypes.func.isRequired
  };

  static defaultProps = {
    atCapacity: false
  };

  state = {
    displayedEvents: [],
    query: ''
  };

  constructor(props) {
    super(props);

    this.searchController = new SearchController(props.events);
  }

  componentDidMount() {
    this.updateItems();
  }

  componentDidUpdate(prevProps) {
    const { events } = this.props;
    const { query } = this.state;

    this.searchController.items = events;
    this.searchController.setSearch(query);

    if (prevProps.events !== events) {
      this.updateItems();
    }
  }

  updateItems = () => {
    this.setState({
      displayedEvents: this.searchController.getArrangedItems()
    });
  };

  _handleSearch(query) {
    this.searchController.setSearch(query);

    this.setState({
      displayedEvents: this.searchController.getArrangedItems(),
      query
    });
  }

  render() {
    const { atCapacity, events, onClick } = this.props;
    const { displayedEvents, query } = this.state;

    if (!events.length) {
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
          css={css`
            position: relative;
            top: -1px;
            width: 90%;
            padding: 10px;
            font-size: 14px;
            margin-bottom: 20px;
            border: 1px solid $borderColor;
            border-radius: 2px;
            transition: all 200ms ease-in-out;
            -webkit-transition: all 200ms ease-in-out;

            &::placeholder {
              color: $lightTextColor;
            }
          `}
          onChange={newQuery => this._handleSearch(newQuery)}
          placeholder="Search events"
          value={query}
        />
        <ul css={{ margin: 0, padding: 0 }}>
          {displayedEvents.map(event => (
            <Event
              count={event.count}
              disabled={atCapacity}
              key={`${event.id}-${event.isWeighted}`}
              name={event.name}
              onClick={() => onClick(event)}
              weighted={event.isWeighted}
            />
          ))}
        </ul>
      </div>
    );
  }
}

export default EventList;
