import React from 'react';

import Input from 'components/input';
import {
  Section,
  SectionContent,
  SectionTitle
} from 'features/workflows/components/show/step';

const PostInput = ({ stepData, stepProgress }) => {
  const updateProgress = (key, value) => {
    const newStepData = {
      ...stepData.value,
      key,
      detail: {
        ...stepData.value.detail,
        [key]: value
      }
    };

    stepData.setValue(newStepData);
    value.length ? stepProgress.setTrue() : stepProgress.setFalse();
  };

  const { postUrl } = stepData.value.detail;

  return (
    <Section>
      <SectionTitle>Send webhook payload to URL:</SectionTitle>
      <SectionContent>
        <Input
          css={{ fontSize: '1rem', width: '50%' }}
          onChange={event => updateProgress('postUrl', event.target.value)}
          placeholder="https://"
          value={postUrl || ''}
        />
      </SectionContent>
    </Section>
  );
};

export default PostInput;
