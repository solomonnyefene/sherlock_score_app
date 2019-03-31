import React from 'react';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import BigButtonList from 'components/big_button_list';
import Step from './step';

import SlackLogo from '../../assets/slack.svg';
import styles from './channel.scss';

const CHANNELS = [
  {
    key: 'slack',
    getSection: function() {
      return {
        title: 'Select a Slack channel',
        content: <div />,
      };
    },
    getData: function() {
      return {
        slackChannel: this.state.slackChannel,
      };
    },
    button: {
      title: 'Slack',
      icon: <img src={SlackLogo} />,
      subtitle: 'Sent to a Slack channel',
    },
    isDone: function() {
      return Boolean(this.state.slackChannel);
    },
  },
  {
    key: 'email',
    getSection: function() {
      return {
        title: 'Enter the email address',
        content: (
          <input
            className={styles.emailInput}
            onChange={event => {
              this.setState(
                { email: event.target.value },
                this.handleProgressUpdate
              );
            }}
          />
        )
      };
    },
    getData: function() {
      return {
        email: this.state.email,
      };
    },
    button: {
      title: 'Email',
      icon: <FontAwesomeIcon icon="envelope" />,
      subtitle: 'Sent to email address(es)',
    },
    isDone: function() {
      return Boolean(this.state.email);
    },
  },
];

const BUTTONS = map(CHANNELS, 'button');

export default class Channel extends React.Component {
  state = {
    selected: null,
    slackChannels: [{name: '#Channel'}],
    slackChannel: 'test'
  };

  //TODO component will mount loads slack channel list
  onSelect = index => {
    this.setState({ selected: index }, this.handleProgressUpdate);
  };

  isStepDone = () => (
    !isNil(this.state.selected) &&
    CHANNELS[this.state.selected].isDone.call(this)
  );

  handleProgressUpdate() {
    const channel = CHANNELS[this.state.selected];

    this.props.onProgressUpdate({
      channel: channel.key,
      done: channel.isDone.call(this),
      data: channel.getData.call(this),
    });
  }

  render() {
    const sections = [
      {
        title: 'Where would you like to receive the alert?',
        content: <BigButtonList buttons={BUTTONS} onSelect={this.onSelect} />,
      },
    ];

    if(!isNil(this.state.selected)) {
      sections.push(CHANNELS[this.state.selected].getSection.call(this));
    }

    return (
      <Step
        number={1}
        done={this.isStepDone()}
        title="Select channel"
        sections={sections}
      />
    );
  }
}
