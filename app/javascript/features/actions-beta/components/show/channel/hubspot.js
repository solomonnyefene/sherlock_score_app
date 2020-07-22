import React from 'react';

import Button from 'components/button_with_icon';
import channelService from './channel_service';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions-beta/components/show/step';

const Loading = () => (
  <Section>
    <SectionTitle>Loading Hubspot integration...</SectionTitle>
  </Section>
);

const MissingHubspotIntegration = () => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  return (
    <Section>
      <SectionContent>
        <form action="/destinations/auth/hubspot" method="post">
          <input name="authenticity_token" type="hidden" value={token} />
          <Button
            css={{
              marginTop: 20,
            }}
            variant="primary"
          >
            Add Sherlock to your Hubspot workspace
          </Button>
        </form>
      </SectionContent>
    </Section>
  );
};

export default ({ stepData, stepProgress }) => {
  const hubspot = channelService[stepData.value.key](stepData, stepProgress);

  if (hubspot && hubspot.isError) {
    return <MissingHubspotIntegration />;
  }

  if (hubspot && (hubspot.isLoading || hubspot.isEmpty)) {
    return <Loading />;
  }

  return null;
};
