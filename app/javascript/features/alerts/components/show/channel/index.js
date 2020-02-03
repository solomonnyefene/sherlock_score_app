import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import Email from './email.js';
import Slack from './slack.js';
import SlackLogo from 'features/alerts/assets/slack';
import channelService from './channel_service';
import { IconText } from 'components/new_table/cells';
import { getIcon } from '../../../util';
import {
  Step,
  StepFlow,
  StepFlowSwitch
} from 'features/workflows/components/show/step';

export default ({ stepData, stepProgress, isEdit }) => {
  const updateProgress = newFlow => {
    const newStepData = {
      ...stepData.value,
      key: newFlow
    };
    stepData.setValue(newStepData);

    switch (newFlow) {
      case 'slack':
        stepProgress.setValue(Boolean(newStepData.slackChannel));
        break;
      case 'email':
        stepProgress.setValue(
          Boolean(newStepData.emails && newStepData.emails.length)
        );
    }
  };

  if (!isEdit) {
    channelService[stepData.value.key](stepData, stepProgress);
  }

  const { slackChannel } = stepData.value;
  const channel = slackChannel && slackChannel.label;
  const label = {
    slack: `Slack ${channel ? `to ${channel}` : ''}`,
    email: 'email to'
  };

  const preview = (
    <div>
      <IconText
        text={label[stepData.value.key]}
        icon={getIcon.channel(stepData.value.key)}
      />
    </div>
  );

  return (
    <Step
      description="Where would you like to receive the alert?"
      done={stepProgress.value}
      initialFlow={stepData.value.key}
      isEdit={isEdit}
      number={1}
      onFlowChange={updateProgress}
      preview={preview}
      title="Select channel"
    >
      <StepFlowSwitch>
        <StepFlow
          description="Sent to a Slack channel"
          flow="slack"
          icon={<SlackLogo />}
          title="Slack"
        >
          <Slack stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
        <StepFlow
          badge="coming-soon"
          description="Sent to email addresses"
          flow="email"
          icon={<FontAwesomeIcon icon="envelope" />}
          title="Email"
        >
          <Email stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
      </StepFlowSwitch>
    </Step>
  );
};
