import React from 'react';
import Input from 'components/input';
import TextArea from 'components/text_area';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
export default function SegmentEvent({ stepData }) {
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
  const { event_name } = stepData.value.detail;
  return (
    <div>
      <Section>
        <SectionTitle>Name your Event</SectionTitle>
        <div style={substyle}>
          Name the event that you will send to Segment when your trigger conditions are met (eg. - pql_created)
        </div>
        <SectionContent>
          <Input
            value={event_name || ''}
            onChange={(event) =>
              updateProgress('event_name', event.target.value)
            }
            css={{ fontSize: 16, width: '50%', marginTop:'15px' }}
          />
        </SectionContent>
      </Section>
    </div>
  );
}
const substyle = {
  position:'relative',
  top:'-25px',
  width: '50%',
  lineHeight:'25px',
  textOverflow: 'wrap',
  fontSize:'14px'
}
