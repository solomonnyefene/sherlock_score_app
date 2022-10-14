import React from 'react';

import Input from 'components/input';
import TextArea from 'components/text_area';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';

const Task = ({ stepData }) => {
  const updateProgress = (key, value) => {
    const newStepData = {
      ...stepData.value,
      detail: {
        ...stepData.value.detail,
        [key]: value,
      },
    };

    stepData.setValue(newStepData);
  };

  const { description, title } = stepData.value.detail;

  return (
    <div>
      <Section>
        <SectionTitle>Task title</SectionTitle>
        <SectionContent>
          <Input
            value={title || ''}
            onChange={(event) => updateProgress('title', event.target.value)}
            css={{ fontSize: 16, width: '50%' }}
          />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>Notes</SectionTitle>
        <SectionContent>
          <TextArea
            css={{
              fontSize: 16,
              lineHeight: '1.2',
              padding: '0.5rem',
              width: '50%',
            }}
            onChange={(event) =>
              updateProgress('description', event.target.value)
            }
            rows={4}
            value={description || ''}
          />
        </SectionContent>
      </Section>
    </div>
  );
};

export default Task;
