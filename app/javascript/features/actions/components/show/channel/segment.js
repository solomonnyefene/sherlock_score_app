import React from 'react';

import Button from 'components/button_with_icon';
import channelService from './channel_service';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';

const Loading = () => (
  <Section>
    <SectionTitle>Loading Segment integration...</SectionTitle>
  </Section>
);

const MissingSegmentIntegration = () => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  return (
    <Section>
      <SectionContent>
        <form action="/destinations/auth/segment" method="post">
          <input name="authenticity_token" type="hidden" value={token} />
          <Button
            css={{
              marginTop: 20,
            }}
            variant="primary"
          >
            Add Sherlock to your Segment workspace
          </Button>
        </form>
      </SectionContent>
    </Section>
  );
};

export default ({ stepData, stepProgress }) => {
  const segment = channelService[stepData.value.key](stepData, stepProgress);

  if (segment && segment.isError) {
    return <MissingSegmentIntegration />;
  }

  if (segment && (segment.isLoading || segment.isEmpty)) {
    return <Loading />;
  }

  return null;
};
