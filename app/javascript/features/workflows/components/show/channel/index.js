import React from 'react';

import Hubspot from './hubspot';
import HubspotLogo from 'features/workflows/assets/hubspot';
import WebhookLogo from 'features/workflows/assets/webhook';
import IntercomLogo from 'features/workflows/assets/intercom';
import PayInvite from './pay_invite';
import Slack from './slack';
import SlackLogo from 'features/workflows/assets/slack';
import { IconText } from 'components/new_table/cells';
import channelService from './channel_service';
import {
  Step,
  StepFlow,
  StepFlowSwitch
} from 'features/workflows/components/show/step';
import { getIcon } from '../../../util';
import { titleize } from 'util/format';

export default ({
  isEdit,
  premiumChannel,
  stepData,
  stepProgress,
  showPremium,
  analyticsTrack
}) => {
  const updateProgress = channelName => {
    const newStepData = {
      ...stepData.value,
      key: channelName
    };
    stepData.setValue(newStepData);

    analyticsTrack(`Workflow selected - ${titleize(channelName)}`);

    switch (channelName) {
      case 'slack':
        stepProgress.setValue(Boolean(newStepData.slackChannel));
        break;
      default:
        stepProgress.setValue(Boolean(newStepData.key));
    }
  };

  if (!isEdit && typeof channelService[stepData.value.key] === 'function') {
    channelService[stepData.value.key](stepData, stepProgress);
  }

  const { slackChannel } = stepData.value;
  const channel = slackChannel && slackChannel.label;
  const label = {
    hubspot: 'Hubspot',
    slack: `Slack ${channel ? `to ${channel}` : ''}`,
    webhook: 'Webhooks'
  };

  const preview = (
    <>
      <IconText
        icon={getIcon.channel(stepData.value.key)}
        text={label[stepData.value.key]}
      />
    </>
  );

  return (
    <Step
      description="Where would you like your action?"
      done={stepProgress.value}
      initialFlow={stepData.value.key}
      isEdit={isEdit}
      number={2}
      onFlowChange={updateProgress}
      preview={preview}
      title="Select connection"
    >
      <StepFlowSwitch>
        <StepFlow flow="slack" title="Slack" icon={<SlackLogo />}>
          <Slack stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
        <StepFlow
          badge={showPremium ? 'premium' : 'none'}
          flow="hubspot"
          icon={<HubspotLogo />}
          title="Hubspot"
        >
          <Hubspot stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
        <StepFlow
          badge={showPremium ? 'premium' : 'none'}
          flow="webhook"
          icon={<WebhookLogo />}
          title="Webhooks"
        />
        <StepFlow
          badge="coming-soon"
          flow="intercom"
          icon={<IntercomLogo />}
          title="Intercom"
        />
      </StepFlowSwitch>
      {premiumChannel && <PayInvite />}
    </Step>
  );
};
