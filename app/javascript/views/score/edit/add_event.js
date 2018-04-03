import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Picker from 'components/core/picker';
import PickerList from 'components/core/picker_list';
import NewButton from 'components/core/new_button';
import MaterialIcon from 'material-icons-react';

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

    analytics.track('Event added to Score', {
      "Event name": event.get('name')
    });
  }

  _renderDropdown () {
    const { events, config } = this.props;
    const { dropdown } = this.state;
    const weighted = config.getEvents();
    const unweighted = events.difference(weighted);

    const containerClasses = classNames(styles.eventPickerContainer, {
      [styles.show]: dropdown
    });

    return (
      <div className={containerClasses}>
        <button
          onClick={() => this.setState({ dropdown: false })}
          className={styles.close}
        >
          <MaterialIcon
            icon="close"
            size={20}
          />
        </button>
        <PickerList
          items={unweighted}
          onSelectResult={event => this._addEvent(event)}
          searchPlaceholder="Filter events"
        />
      </div>
    );
  }

  render () {
    const { config } = this.props;
    const { dropdown } = this.state;
    const count = config.getWeights().filter(weight => weight > 0).length;
    const isDisabled = count >= MAX_EVENTS;

    return (
      <div>
        {this._renderDropdown()}
        {!dropdown && (
          <NewButton
            theme="link"
            className={styles.addEvent}
            onClick={e => this.setState({ dropdown: true })}
            disabled={isDisabled}
          >
            + Add event
          </NewButton>
        )}
      </div>
    );
  }
}

export default AddEvent;
