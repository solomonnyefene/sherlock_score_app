import React from 'react';

import Hubspot from './hubspot';
import HubspotLogo from 'features/actions-beta/assets/hubspot';
import WebhookLogo from 'features/actions-beta/assets/webhook';
import IntercomLogo from 'features/actions-beta/assets/intercom';
import PayInvite from './pay_invite';
import Slack from './slack';
import SlackLogo from 'features/actions-beta/assets/slack';
import { IconText } from 'components/new_table/cells';
import channelService from './channel_service';
import {
  Step,
  StepFlow,
  StepFlowSwitch
} from 'features/actions-beta/components/show/step';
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

    analyticsTrack(`Action selected - ${titleize(channelName)}`);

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
        <StepFlow
          description="Get Slack alerts for key events"
          flow="slack"
          icon={<SlackLogo />}
          title="Slack"
        >
          <Slack stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
        <StepFlow
          badge={showPremium ? 'premium' : 'none'}
          description="Create tasks and update Hubspot"
          flow="hubspot"
          icon={<HubspotLogo />}
          title="Hubspot"
        >
          <Hubspot stepData={stepData} stepProgress={stepProgress} />
        </StepFlow>
        <StepFlow
          badge={showPremium ? 'premium' : 'none'}
          description="Unleash your imagination"
          flow="webhook"
          icon={<WebhookLogo />}
          title="Webhooks"
        />
        <StepFlow
          badge="coming-soon"
          description="Tag users &amp; accounts"
          flow="intercom"
          icon={<IntercomLogo />}
          title="Intercom"
        />
      </StepFlowSwitch>
      {premiumChannel && <PayInvite />}
    </Step>
  );
};
