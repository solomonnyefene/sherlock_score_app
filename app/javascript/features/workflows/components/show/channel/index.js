import React from 'react';

import HubspotLogo from 'features/workflows/assets/hubspot';
import IntercomLogo from 'features/workflows/assets/intercom';
import Slack from './slack';
import SlackLogo from 'features/workflows/assets/slack';
import channelService from './channel_service';
import { IconText } from 'components/new_table/cells';
import {
  Step,
  StepFlowSwitch,
  StepFlow
} from 'features/workflows/components/show/step';
import { getIcon } from '../../../util';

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
      case 'hubspot':
        stepProgress.setValue(Boolean(newStepData.key));
    }
  };

  if (!isEdit) {
    channelService[stepData.value.key](stepData, stepProgress);
  }

  const { slackChannel } = stepData.value;
  const channel = slackChannel && slackChannel.label;
  const label = {
    slack: `Slack ${channel ? `to ${channel}` : ''}`,
    hubspot: 'Hubspot'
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
