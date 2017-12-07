import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Picker from 'components/core/picker';
import NewButton from 'components/core/new_button';
import Icon from 'components/core/icon';

import styles from './add_event.scss';

const MAX_EVENTS = 30;

class AddEvent extends Component {
  static propTypes = {
    events: PropTypes.object.isRequired,
    config: PropTypes.object.isRequired
  };

  state = {
    dropdown: false
  };

  _addEvent (event) {
    const { config } = this.props;

    config.weigh(event, 1);
    this.setState({ dropdown: false });
  }

  _renderDropdown () {
    const { events, config } = this.props;
    const weighted = config.getEvents();
    const unweighted = events.difference(weighted);

    return (
      <div className={styles.eventPickerContainer}>
        <Picker
          items={unweighted}
          keyField='id'
          labelField='name'
          defaultLabel='Select an event'
          onChange={event => this._addEvent(event)}
          small
        />
      </div>
    );
  }

  render () {
    const { config } = this.props;
    const { dropdown } = this.state;
    const count = config.getWeights().filter(weight => weight > 0).length;
    const isDisabled = count >= MAX_EVENTS;

    if (dropdown) {
      return this._renderDropdown();
    }

    return (
      <NewButton
        theme="link"
        className={styles.addEvent}
        onClick={(e) => this.setState({ dropdown: true })}
        disabled={isDisabled}
      >
        <Icon icon={Icon.ADD} className={styles.addIcon} />
        Add an event
      </NewButton>
    );
  }
}

export default AddEvent;
