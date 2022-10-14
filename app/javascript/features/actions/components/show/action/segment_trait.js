import React from 'react';
import Input from 'components/input';
import TextArea from 'components/text_area';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
export default function SegmentTrait({ stepData }) {
  const updateProgress = (key, value) => {
    const newStepData = {
      ...stepData.value,
      jeremiah: 'Test',
      detail: {
        ...stepData.value.detail,
        [key]: value,
      },
    };
    stepData.setValue(newStepData);
  };
  const { trait, trait_value } = stepData.value.detail;
  return (
    <div>
      <Section>
        <SectionTitle>Enter Trait</SectionTitle>
        <SectionContent>
          <Input
            value={trait || ''}
            onChange={(event) => updateProgress('trait', event.target.value)}
            css={{ fontSize: 16, width: '50%' }}
          />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>Enter trait value when condition is met</SectionTitle>
        <SectionContent>
          <Input
            value={trait_value || ''}
            onChange={(event) =>
              updateProgress('trait_value', event.target.value)
            }
            css={{ fontSize: 16, width: '50%' }}
          />
        </SectionContent>
      </Section>
    </div>
  );
}
