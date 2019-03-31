import React from 'react';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import BigButtonList from 'components/big_button_list';
import Step from './step';

import SlackLogo from '../../assets/slack.svg';
import styles from './trigger.scss';

const TRIGGERS = [
  {
    key: 'score',
    getSection: function() {
      return {
        title: '2',
        content: <div />,
      };
    },
    getData: function() {
      return {

      };
    },
    button: {
      title: 'Score changes',
      icon: (
        <FontAwesomeIcon
          style={{color: styles.scoreColor, transform: 'rotate(-20deg)'}}
          icon="circle-notch"
        />
      ),
    },
    isDone: function() {
      return Boolean(true);
    },
  },
  {
    key: 'new_users',
    getSection: function() {
      return {
        title: '2',
        content: <div />,
      };
    },
    getData: function() {
      return {

      };
    },
    button: {
      title: 'New users',
      icon: (
        <FontAwesomeIcon
          icon="user-plus"
          style={{color: styles.userColor}}
        />
      ),
    },
    isDone: function() {
      return Boolean(true);
    },
  },
  {
    key: 'activation',
    getSection: function() {
      return {
        title: '2',
        content: <div />,
      };
    },
    getData: function() {
      return {

      };
    },
    button: {
      title: 'Activation changes',
      icon: (
        <FontAwesomeIcon
          icon="check-circle"
          style={{color: styles.activationColor}}
        />
      ),
    },
    isDone: function() {
      return Boolean(true);
    },
  },
  {
    key: 'segment',
    getSection: function() {
      return {
        title: '2',
        content: <div />,
      };
    },
    getData: function() {
      return {

      };
    },
    button: {
      title: 'Entering a segment',
      icon: (
        <FontAwesomeIcon
          icon="door-open"
          style={{color: styles.segmentColor}}
        />
      ),
    },
    isDone: function() {
      return Boolean(true);
    },
  },
  {
    key: 'custom',
    getSection: function() {
      return {
        title: '2',
        content: <div />,
      };
    },
    getData: function() {
      return {

      };
    },
    button: {
      title: 'Custom alert',
      icon: (
        <FontAwesomeIcon
          icon="cog"
          style={{color: styles.cogColor}}
        />
      ),
    },
    isDone: function() {
      return Boolean(true);
    },
  },
];

const BUTTONS = map(TRIGGERS, 'button');

export default class Trigger extends React.Component {
  state = {
    selected: null,
  };

  onSelect = index => {
    this.setState({ selected: index }, this.handleProgressUpdate);
  };

  isStepDone = () => (
    !isNil(this.state.selected) &&
    TRIGGERS[this.state.selected].isDone.call(this)
  );

  handleProgressUpdate() {
    const channel = TRIGGERS[this.state.selected];

    this.props.onProgressUpdate({
      channel: channel.key,
      done: channel.isDone.call(this),
      data: channel.getData.call(this),
    });
  }

  render() {
    const sections = [
      {
        title: 'Where would you like to be alerted about?',
        content: <BigButtonList buttons={BUTTONS} onSelect={this.onSelect} />,
      },
    ];

    if(!isNil(this.state.selected)) {
      sections.push(TRIGGERS[this.state.selected].getSection.call(this));
    }

    return (
      <Step
        number={2}
        done={this.isStepDone()}
        title="Configure trigger"
        sections={sections}
      />
    );
  }
}
