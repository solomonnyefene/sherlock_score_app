import React, { Suspense } from 'react';
import Select from 'react-select';

import { Section, SectionTitle, SectionContent } from 'features/alerts/components/show/step';
import AddToSlackButton from 'features/alerts/assets/add-to-slack.svg';
import styles from './slack.scss';
import channelService from './channel.service';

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
  const slack = channelService[stepData.value.key](stepData, stepProgress)

  if (!slack) {
    return <MissingSlackIntegration />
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
