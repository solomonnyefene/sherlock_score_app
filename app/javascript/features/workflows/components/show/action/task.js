import React, { useState } from 'react';
import Select from 'react-select';

import Input from 'components/input';
import TextArea from 'components/text_area';
import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/workflows/components/show/step';

const Task = ({ stepData }) => {
  const updateProgress = (key, value) => {
    const newStepData = {
      ...stepData.value,
      [key]: value
    };

    stepData.setValue(newStepData);
  };

  const { title, notes, type } = stepData.value;

  return (
    <div>
      <Section>
        <SectionTitle>Task title</SectionTitle>
        <SectionContent>
          <Input
            value={title || ''}
            onChange={event => updateProgress('title', event.target.value)}
            css={{ width: '50%' }}
          />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>Type</SectionTitle>
        <SectionContent>
          <Select
            value={type || null}
            onChange={value => updateProgress('type', value)}
            css={{ width: '25%' }}
          />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>Notes</SectionTitle>
        <SectionContent>
          <TextArea
            rows={5}
            value={notes || ''}
            onChange={event => updateProgress('notes', event.target.value)}
            css={{ width: '50%' }}
          />
        </SectionContent>
      </Section>
    </div>
  );
};

export default Task;
