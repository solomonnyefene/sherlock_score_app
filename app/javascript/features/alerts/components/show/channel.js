import React from 'react';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';
import CreatableSelect from 'react-select/lib/Creatable';

import currentProductStore from 'features/current_product/store';
import BigButtonList from 'components/big_button_list';
import Step from './step';
import SlackLogo from '../../assets/slack.svg';
import styles from './channel.scss';

const CHANNELS = [
  {
    key: 'slack',
    getSection: function() {
      const mappedChannels = this.state.slackChannels.map(channel => ({
        label: `#${channel.name}`,
        value: channel.id,
      }));

      return {
        title: 'Select a Slack channel',
        content:
          mappedChannels.length ?
          (
            <Select
              options={mappedChannels}
              onChange={slackChannel => (
                this.setState({slackChannel}, this.handleProgressUpdate)
              )}
              value={this.state.slackChannel}
              className={styles.select}
            />
          ) :
          <FontAwesomeIcon icon="spinner" spin />,
      };
    },
    getData: function() {
      return {
        slackChannel: this.state.slackChannel && this.state.slackChannel.value,
      };
    },
    button: {
      title: 'Slack',
      icon: <img src={SlackLogo} />,
      subtitle: 'Sent to a Slack channel',
    },
    isDone: function() {
      return Boolean(this.state.slackChannel && this.state.slackChannel.value);
    },
  },
  {
    key: 'email',
    getSection: function() {
      return {
        title: 'Enter the email address',
        content: (
          <CreatableSelect
            components={{
              DropdownIndicator: null,
            }}
            inputValue={this.state.email}
            isClearable
            isMulti
            menuIsOpen={false}
            onChange={emails => (
              this.setState({emails}, this.handleProgressUpdate)
            )}
            onInputChange={email => (
              this.setState({email}, this.handleProgressUpdate)
            )}
            onKeyDown={event => {
              const { email, emails } = this.state;

              if (!email || !email.match(/^\S+@\S+$/)) {
                return;
              }

              switch (event.key) {
                case 'Enter':
                case 'Tab':
                case ',':
                case ';':
                  this.setState({
                    email: '',
                    emails: [
                      ...emails,
                      {
                        value: email,
                        label: email,
                      },
                    ],
                  }, this.handleProgressUpdate);
                  event.preventDefault();
              }
            }}
            onBlur={() => {
              const { email, emails } = this.state;

              if (!email || !email.match(/^\S+@\S+$/)) {
                return;
              }

              this.setState({
                email: '',
                emails: [
                  ...emails,
                  {
                    value: email,
                    label: email,
                  },
                ],
              }, this.handleProgressUpdate);
            }}
            placeholder="Enter the email addressses separated by commas"
            value={this.state.emails}
          />
        )
      };
    },
    getData: function() {
      return {
        emails: this.state.emails,
      };
    },
    button: {
      title: 'Email',
      icon: <FontAwesomeIcon icon="envelope" />,
      subtitle: 'Sent to email address(es)',
    },
    isDone: function() {
      return Boolean(this.state.emails.length);
    },
  },
];

const BUTTONS = map(CHANNELS, 'button');

export default class Channel extends React.Component {
  state = {
    selected: null,
    slackChannels: [],
    slackChannel: null,
    email: '',
    emails: [],
  };

  componentWillMount() {
    fetch(`/app/products/${currentProductStore.id}/slack/channels`, {
      credentials: 'same-origin'
    })
      .then(r => r.json())
      .then(({ channels }) => {
        this.setState({ slackChannels: channels })
      })
  }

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
