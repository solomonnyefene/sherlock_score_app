import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Picker from 'components/core/picker';
import PickerList from 'components/core/picker_list';
import NewButton from 'components/core/new_button';
import MaterialIcon from 'material-icons-react';
import SearchController from 'util/search_controller'
import TextInput from 'components/core/text_input';
import { withScore } from 'score/context'
import styles from './events.scss';

const MAX_EVENTS = 30;

const Event = ({ name, weighted, onClick }) =>
  <li className={classNames(styles.item, { [styles.weighted]: weighted })} onClick={onClick}>
    <MaterialIcon
      size={14}
      color={weighted && "#5ec29f"}
      icon={weighted  ? "check" : "add"} />
    { name }
  </li>


@withScore
class AddEvent extends Component {
  static propTypes = {
    events: PropTypes.array.isRequired,
    score: PropTypes.object.isRequired
  };

  state = {
    dropdown: false,
    items: [],
    searchValue: ''
  };

  constructor(props) {
    super(props)
    this.state = {
      dropdown: false,
      items: props.events,
      searchValue: ''
    }

    this.searchController = new SearchController(props.events)
  }

  _addEvent (event) {
    this.props.score.addWeightedEvent({
      ...event,
      weight: 0.1
    })

    analytics.track('Event added to Score', {
      "Event name": event.get('name')
    });
  }

  _setSearch = (value) => {
    this.searchController.setSearch(value)
    const items = this.searchController.getArrangedItems()
    this.setState({ searchValue: value, items })
  }

  _toggleEvent = e => {
    const { events, score } = this.props;
    const weighted = score.event_weights

    if (weighted.find(w => w.id === e.id)) {
      score.removeWeightedEvent(e)
    } else {
      score.addWeightedEvent({
        ...e,
        weight: 0.0
      })
    }
  }

  render () {
    const { events, score } = this.props
    const { searchValue, items } = this.state
    const weighted = score.event_weights

    const containerClasses = classNames(styles.eventPickerContainer, {
      [styles.show]: true
    })

    return (
      <div className={containerClasses}>
      <TextInput
        className={styles.filter}
        placeholder={"Search events"}
        onChange={this._setSearch}
        ref={component => this._input = component}
        value={searchValue} />
        <ul className={ styles.list }>
          { items.map(e =>
              <Event
                key={e.id}
                name={e.name}
                onClick={() => this._toggleEvent(e)}
                weighted={weighted.find(w => w.id === e.id)} />
            ) }
        </ul>
      </div>
    );
  }
}

export default AddEvent;
