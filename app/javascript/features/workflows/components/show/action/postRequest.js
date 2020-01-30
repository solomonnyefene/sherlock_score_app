import React from 'react';

import Input from 'components/input';
import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/workflows/components/show/step';

const PostInput = ({ stepData, stepProgress }) => {
  const updateProgress = (key, value) => {
    const newStepData = {
      ...stepData.value,
      key,
      [key]: value
    };

    stepData.setValue(newStepData);
    value.length ? stepProgress.setTrue() : stepProgress.setFalse();
  };

  const { postUrl } = stepData.value;

  return (
    <div>
      <Section>
        <SectionTitle css={{ marginTop: '2rem' }}>
          Send Webflow payload to url:
        </SectionTitle>
        <SectionContent>
          <Input
            value={postUrl || ''}
            onChange={event => updateProgress('postUrl', event.target.value)}
            css={{ width: '50%', fontSize: '100%' }}
            placeholder="http://"
          />
        </SectionContent>
      </Section>
    </div>
  );
};

export default PostInput;
