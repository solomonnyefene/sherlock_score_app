import React, { Suspense } from 'react';
import Select from 'react-select';

import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
import AddToSlackButton from 'features/actions/assets/add-to-slack.svg';
import styles from '../channel/slack.module.scss';
import channelService from '../channel/channel_service';
import TagCloud from './tag_cloud';
import TagCreator from './tag_creator';

const Loading = () => (
  <Section>
    <SectionTitle>Select / Create an Intercom Tag</SectionTitle>
    <SectionContent>
      <Select className={styles.select} placeholder="Loading..." />
    </SectionContent>
  </Section>
);

const MissingIntercomIntegration = () => (
  <Section>
    <SectionTitle>Add An Intercom Connection</SectionTitle>
    <SectionContent>
      <p> You will need to Add an Intercom Connection</p>
    </SectionContent>
  </Section>
);

const TagSelector = ({ stepData, stepProgress }) => {
  const intercom = channelService[stepData.value.key](stepData, stepProgress);

  if (intercom.isError) {
    return <MissingIntercomIntegration />;
  }

  if (intercom.isLoading || intercom.isEmpty) {
    return <Loading />;
  }

  return (
    <Section>
      <SectionTitle>Select / Create an Intercom Tag</SectionTitle>
      <SectionContent>
        <span className={styles.tags_container}>
          <Select
            options={stepData.value.mappedTags || intercom.mappedTags}
            className={styles.select_inline}
            value={intercom.slackChannel}
            onChange={intercom.setTags}
          />
          <TagCreator intercom={intercom} />
        </span>
        <TagCloud
          data={intercom}
          removeTag={intercom.removeTag}
          mappedTags={stepData.value.mappedTags || intercom.mappedTags || []}
        />
      </SectionContent>
    </Section>
  );
};

export default ({ stepData, stepProgress }) => {
  return (
    <Suspense fallback={<Loading />}>
      <TagSelector stepData={stepData} stepProgress={stepProgress} />
    </Suspense>
  );
};
