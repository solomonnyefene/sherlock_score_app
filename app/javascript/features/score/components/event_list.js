import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, } from 'mobx-react';
import TextInput from 'components/core/text_input';
import Event from 'features/score/components/event';
import SearchController from 'util/search_controller';

import styles from './event_list.module.scss';

@observer
class EventList extends Component {
  static propTypes = {
    events: PropTypes.array.isRequired,
    onClick: PropTypes.func.isRequired,
    atCapacity: PropTypes.bool,
  };

  static defaultProps = {
    atCapacity: false,
  };

  state = {
    query: '',
    displayedEvents: [],
  };

  constructor (props) {
    super(props);

    this.searchController = new SearchController(props.events);
  }

  componentDidMount() {
    this.updateItems();
  }

  componentDidUpdate (prevProps) {
    const { query } = this.state;
    const { events } = this.props;

    this.searchController.setItems(events);
    this.searchController.setSearch(query);

    if (prevProps.events !== events) {
      this.updateItems();
    }
  }

  updateItems = () => {
    this.setState({
      displayedEvents: this.searchController.getArrangedItems(),
    });
  };

  _handleSearch (query) {
    this.searchController.setSearch(query);

    this.setState({ query, displayedEvents: this.searchController.getArrangedItems() });
  }

  render () {
    const { events, onClick, atCapacity } = this.props;
    const { query, displayedEvents } = this.state;

    if (!events.length) {
      return (
        <p>
          Still waiting for your events. It won't be long now...
        </p>
      );
    }

    return (
      <div className={styles.container}>
        <TextInput
          className={styles.searchbox}
          placeholder="Search events"
          onChange={newQuery => this._handleSearch(newQuery)}
          value={query}
        />
        <ul className={styles.list}>
          {displayedEvents.map(event => (
            <Event
              key={`${event.id}-${event.isWeighted}`}
              name={event.name}
              count={event.count}
              onClick={() => onClick(event)}
              weighted={event.isWeighted}
              disabled={atCapacity}
            />
          ))}
        </ul>
      </div>
    );
  }
}

export default EventList;
