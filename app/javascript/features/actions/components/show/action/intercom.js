import React, { Suspense } from 'react';
import Select from 'react-select';

import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
import styles from '../channel/slack.module.scss';
import channelService from '../channel/channel_service';
import TagCloud from './tag_cloud';
import TagCreator from './tag_creator';
import IntercomLogo from 'features/actions/assets/intercom';
import Button from 'components/button_with_icon';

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
    <SectionTitle>Add an Intercom connection</SectionTitle>
    <SectionContent>
      <a href="/destinations/intercom">
        <Button
          css={{
            marginTop: 20,
          }}
          variant="outline"
        >
          <span
            css={{
              '> svg': {
                marginRight: 10,
                verticalAlign: 'middle',
                width: 25,
              },
            }}
          >
            <IntercomLogo />
          </span>
          Connect to Intercom
        </Button>
      </a>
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
