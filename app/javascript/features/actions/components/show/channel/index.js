import React from 'react';

import Hubspot from './hubspot';
import Copper from './copper';
import HubspotLogo from 'features/actions/assets/hubspot';
import WebhookLogo from 'features/actions/assets/webhook';
import IntercomLogo from 'features/actions/assets/intercom';
import { SegmentLogo } from 'features/actions/assets/segment';
import { CopperLogo } from 'features/actions/assets/copper';

import PayInvite from './pay_invite';
import Slack from './slack';
import { Link } from 'react-router-dom';
import SlackLogo from 'features/actions/assets/slack';
import { IconText } from 'components/new_table/cells';
import channelService from './channel_service';
import { UserContext } from '../../../../../lib/context';

import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
import Input from 'components/input';
import IntercomTagPreview from '../preview_status/intercom_tag_preview_widget';
import {
  Step,
  StepFlow,
  StepFlowSwitch,
} from 'features/actions/components/show/step';
import { getIcon } from '../../../util';
import { titleize } from 'util/format';
import Segment from './segment';

export default ({
  isEdit,
  premiumChannel,
  stepData,
  stepProgress,
  showPremium,
  analyticsTrack,
  props,
}) => {
  const updateProgress = (channelName) => {
    const newStepData = {
      ...stepData.value,
      key: channelName,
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
  const user = React.useContext(UserContext);
  const isIntegratedSegment = window.Score.product.integrated_segment;

  const { slackChannel } = stepData.value;
  const channel = slackChannel && slackChannel.label;

  const label = {
    hubspot: 'Hubspot',
    slack: `Slack ${channel ? `to ${channel}` : ''}`,
    webhook: 'Webhooks',
    intercom: 'Intercom',
    segment: 'Segment',
    copper: 'Copper',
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
    <>
      <Step
        description="Where would you like your action?"
        done={stepProgress.value}
        initialFlow={stepData.value.key}
        isEdit={isEdit}
        number={2}
        onFlowChange={updateProgress}
        preview={preview}
        title="Select Destination"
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
            badge={
              user.features.intercom_tags
                ? showPremium
                  ? 'premium'
                  : 'none'
                : 'coming-soon'
            }
            description="Tag users &amp; accounts"
            flow="intercom"
            icon={<IntercomLogo />}
            title="Intercom"
          ></StepFlow>

          <StepFlow
            badge={
              user.features.segment_connections
                ? showPremium
                  ? 'premium'
                  : 'none'
                : 'coming-soon'
            }
            description="Send events and traits to Segment"
            flow="segment"
            icon={
              <SegmentLogo active={Boolean(stepData.value.key === 'segment')} />
            }
            title="Segment"
          >
            <Segment stepData={stepData} stepProgress={stepProgress} />
          </StepFlow>
          {
            user.features.home_feed && 
            <StepFlow
              badge={showPremium ? 'premium' : 'none'}
              description="Update records in Copper"
              flow="copper"
              icon={<CopperLogo 
                active={Boolean(stepData.value.key === 'copper')}
              />}
              title="Copper"
            >
             <Copper stepData={stepData} stepProgress={stepProgress} />
            </StepFlow>
          }
         
          <StepFlow
            badge={showPremium ? 'premium' : 'none'}
            description="Unleash your imagination"
            flow="webhook"
            icon={<WebhookLogo />}
            title="Webhooks"
          />
        </StepFlowSwitch>
        {premiumChannel && <PayInvite />}
      </Step>
    </>
  );
};
