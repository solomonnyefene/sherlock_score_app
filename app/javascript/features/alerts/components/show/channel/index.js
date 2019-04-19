import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getIcon } from '../../../util'
import { Step, StepFlowSwitch, StepFlow } from 'features/alerts/components/show/step';
import Slack from './slack.js';
import Email from './email.js';
import SlackLogo from 'features/alerts/assets/slack.svg';
import styles from './index.scss';
import { IconText } from 'components/new_table/cells';
import channelService from './channel.service';

export default ({ stepData, stepProgress, isEdit }) => {
  const updateProgress = newFlow => {
    const newStepData = {
      ...stepData.value,
      key: newFlow,
    };
    stepData.setValue(newStepData);
    
    switch(newFlow) {
      case 'slack':
        stepProgress.setValue(
          Boolean(newStepData.slackChannel)
        );
        break;
      case 'email':
        stepProgress.setValue(
          Boolean(newStepData.emails && newStepData.emails.length)
        );
    }
  };

  if (!isEdit) {
    channelService[stepData.value.key](stepData, stepProgress)
  }

  const { slackChannel } = stepData.value;
  const channel = slackChannel && slackChannel.label;
  const label = {
    slack: `Slack ${channel ? `to ${channel}` : ''}`,
    email: 'email to'
  };

  const preview = <div>
    <IconText
      text={label[stepData.value.key]}
      icon={getIcon.channel(stepData.value.key)}
    />
  </div>

  return (
    <Step
      number={1}
      title="Select channel"
      description="Where would you like to receive the alert?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
      isEdit={isEdit}
      initialFlow={stepData.value.key}
      preview={preview}
    >
      <StepFlowSwitch>
        <StepFlow
          flow="slack"
          title="Slack"
          description="Sent to a Slack channel"
          icon={<img src={SlackLogo} />}
        >
          <Slack stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
        <StepFlow
          flow="email"
          title="Email"
          description="Sent to email addresses"
          icon={<FontAwesomeIcon icon="envelope" />}
          comingSoon
        >
          <Email stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
      </StepFlowSwitch>
    </Step>
  );
};
