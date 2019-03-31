import React from 'react';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import BigButtonList from 'components/big_button_list';
import Step from './step';

import SlackLogo from '../../assets/slack.svg';
import styles from './frequency.scss';

const FREQUENCIES = [
  {
    key: 'realtime',
    button: {
      title: 'Real-time',
      icon: (
        <FontAwesomeIcon
          style={{ color: styles.realtimeColor }}
          icon="bolt"
        />
      ),
      subtitle: 'Immediate individual alerts',
    },
  },
  {
    key: 'daily',
    button: {
      title: 'Daily summary',
      icon: (
        <FontAwesomeIcon
          style={{ color: styles.dailyColor }}
          icon="calendar-alt"
        />
      ),
      subtitle: 'Rolled up into a summary',
    },
  },
];

const BUTTONS = map(FREQUENCIES, 'button');

export default class Frequency extends React.Component {
  state = {
    selected: null,
  };

  onSelect = index => {
    this.setState({ selected: index }, this.handleProgressUpdate);
  };

  isStepDone = () => !isNil(this.state.selected);

  handleProgressUpdate() {
    this.props.onProgressUpdate({
      done: true,
      data: FREQUENCIES[this.state.selected].key,
    });
  }

  render() {
    const sections = [
      {
        title: 'How often would you like to be alerted?',
        content: <BigButtonList buttons={BUTTONS} onSelect={this.onSelect} />,
      },
    ];

    return (
      <Step
        number={3}
        done={this.isStepDone()}
        title="Frequency"
        sections={sections}
      />
    );
  }
}
