import React, { Suspense } from 'react';
import Select from 'react-select';

import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
import AddToSlackButton from 'features/actions/assets/add-to-slack.svg';
import styles from './slack.module.scss';
import channelService from './channel_service';

const Loading = () => (
  <Section>
    <SectionTitle>Select a Slack channel</SectionTitle>
    <SectionContent>
      <Select className={styles.select} placeholder="Loading..." />
    </SectionContent>
  </Section>
);

const MissingSlackIntegration = () => (
  <Section>
    <SectionTitle>Add Sherlock to your Slack workspace</SectionTitle>
    <SectionContent>
      <a href="/destinations/auth/slack">
        <img src={AddToSlackButton} className={styles.addToSlackButton} />
      </a>
    </SectionContent>
  </Section>
);

const ChannelSelector = ({ stepData, stepProgress }) => {
  console.log('THIS IS STEP DATAs', stepData);
  console.log('THIS IS STEP PROGRESS', stepProgress);
  const slack = channelService[stepData.value.key](stepData, stepProgress);

  if (slack.isError) {
    return <MissingSlackIntegration />;
  }

  if (slack.isLoading || slack.isEmpty) {
    return <Loading />;
  }

  return (
    <Section>
      <SectionTitle>Select a Slack channel</SectionTitle>
      <SectionContent>
        <Select
          options={slack.mappedChannels}
          className={styles.select}
          value={slack.slackChannel}
          onChange={slack.setSlackChannel}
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
