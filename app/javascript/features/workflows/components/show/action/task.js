import React, { useState } from 'react';
import Select from 'react-select';

import Input from 'components/input';
import TextArea from 'components/text_area';
import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/workflows/components/show/step';

const Task = () => {
  const [title, setTitle] = useState(null);
  const [type, setType] = useState(null);
  const [notes, setNotes] = useState(null);

  return (
    <div>
      <Section>
        <SectionTitle>Task title</SectionTitle>
        <SectionContent>
          <Input
            value={title}
            onChange={event => setTitle(event.target.value)}
            css={{ width: '50%' }}
          />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>Type</SectionTitle>
        <SectionContent>
          <Select value={type} onChange={setType} css={{ width: '25%' }} />
        </SectionContent>
      </Section>
      <Section>
        <SectionTitle>Notes</SectionTitle>
        <SectionContent>
          <TextArea
            rows={5}
            value={notes}
            onChange={event => setNotes(event.target.value)}
            css={{ width: '50%' }}
          />
        </SectionContent>
      </Section>
    </div>
  );
};

export default Task;
