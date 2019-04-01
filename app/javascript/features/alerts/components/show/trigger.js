import React from 'react';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import { observer } from 'mobx-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';

import { injectStores } from 'lib/stores';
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

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class Trigger extends React.Component {
  state = {
    selected: null,
    score: null,
  };

  onSelect = index => {
    this.setState({ selected: index }, this.handleProgressUpdate);
  };

  isStepDone = () => (
    !isNil(this.state.selected) &&
    !isNil(this.state.score) &&
    TRIGGERS[this.state.selected].isDone.call(this)
  );

  handleProgressUpdate() {
    const trigger = TRIGGERS[this.state.selected];

    if (!trigger) {
      return {
        done: false,
      };
    }

    this.props.onProgressUpdate({
      trigger: trigger.key,
      done: this.isStepDone(),
      data: trigger.getData.call(this),
    });
  }

  render() {
    const { scores } = this.props.scoresStore;
    const mappedScoreProfiles = scores.items.map(score => ({
      value: score.id,
      label: score.name,
    }));

    const sections = [
      {
        title: 'Where would you like to be alerted about?',
        content: <BigButtonList buttons={BUTTONS} onSelect={this.onSelect} />,
      },
      {
        title: 'In which score profile?',
        content: (
          <Select
            options={mappedScoreProfiles}
            onChange={score => (
              this.setState({score}, this.handleProgressUpdate)
            )}
            value={this.state.score}
            className={styles.select}
          />
        )
      }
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

export default Trigger;
