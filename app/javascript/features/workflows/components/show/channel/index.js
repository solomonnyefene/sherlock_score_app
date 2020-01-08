import React from 'react';

import { getIcon } from '../../../util';
import {
  Step,
  StepFlowSwitch,
  StepFlow
} from 'features/alerts/components/show/step';
import Slack from './slack.js';
import SlackLogo from 'features/workflows/assets/slack';
import HubspotLogo from 'features/workflows/assets/hubspot';
import IntercomLogo from 'features/workflows/assets/intercom';
import styles from './index.module.scss';
import { IconText } from 'components/new_table/cells';
import channelService from './channel_service';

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
      number={1}
      title="Select connection"
      description="Where would you like your workflow?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
      isEdit={isEdit}
      initialFlow={stepData.value.key}
      preview={preview}
    >
      <StepFlowSwitch>
        <StepFlow flow="slack" title="Slack" icon={<SlackLogo />}>
          <Slack stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
        <StepFlow flow="hubspot" title="Hubspot" icon={<HubspotLogo />} />
        <StepFlow
          flow="intercom"
          title="Intercom"
          icon={<IntercomLogo />}
          comingSoon
        />
      </StepFlowSwitch>
    </Step>
  );
};
