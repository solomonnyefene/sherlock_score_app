import React, { Suspense } from 'react';
import { useStateful } from 'react-hanger';
import useFetch from 'fetch-suspense';
import Select from 'react-select';

import { Section, SectionTitle, SectionContent } from 'features/alerts/components/show/step';
import { slackChannelsPath } from 'features/alerts/routes/helpers';
import AddToSlackButton from 'features/alerts/assets/add-to-slack.svg';
import styles from './slack.scss';

const Loading = () => (
  <Section>
    <SectionTitle>Loading...</SectionTitle>
  </Section>
);

const MissingSlackIntegration = () => (
  <Section>
    <SectionTitle>Add Sherlock to your Slack workspace</SectionTitle>
    <SectionContent>
      <a href="https://google.com">
        <img src={AddToSlackButton} className={styles.addToSlackButton} />
      </a>
    </SectionContent>
  </Section>
);

const ChannelSelector = ({ stepData, stepProgress }) => {
  const slackChannel = stepData.value.slackChannel;

  let response;
  try {
    response = useFetch(slackChannelsPath());
  } catch (fetchError) {
    if (fetchError instanceof Promise) {
      throw fetchError;
    }

    return <MissingSlackIntegration />;
  }
  
  const mappedChannels = response.channels.map(channel => ({
    label: `#${channel.name}`,
    value: channel.id,
  }));

  const setSlackChannel = newSlackChannel => {
    const newStepProgress = {
      ...stepData.value,
      key: 'slack',
      slackChannel: newSlackChannel,
      connectionAuthorizationId: response.connection_authorization_id,
    };

    stepData.setValue(newStepProgress);
    stepProgress.setValue(true);
  };

  if(slackChannel && slackChannel.value && !slackChannel.label) {
    const channel = mappedChannels.find(
      ({value}) => value === slackChannel.value
    );

    if(channel) {
      setSlackChannel(channel);
    }
  }

  return (
    <Section>
      <SectionTitle>Select a Slack channel</SectionTitle>
      <SectionContent>
        <Select
          options={mappedChannels}
          className={styles.select}
          value={slackChannel}
          onChange={setSlackChannel}
        />
      </SectionContent>
    </Section>
  );
};

export default ({ stepData, stepProgress }) => {
  return (
    <Suspense fallback={<Loading />}>
      <ChannelSelector stepData={stepData} stepProgress={stepProgress} />
    </Suspense>
  );
};
