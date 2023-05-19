import React from 'react';
import Input from 'components/input';
import TextArea from 'components/text_area';
import TooltipButton from 'components/core/tooltip_button';
import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
export default function SegmentAccountEvent({ stepData }) {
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
        <SectionTitle>Name your event</SectionTitle>
        <div style={substyle}>
          Name the event that you will send to Segment when your trigger conditions are met (eg. - pql_created)
          &nbsp;
          <TooltipButton
            placement="below"
            title='This “account event” will be assigned to the first user created in that account.'>
            <i className="fa fa-info" />
         </TooltipButton>
        </div>
        <SectionContent marginTop="0px">
          <Input
            value={event_name || ''}
            onChange={(event) =>
              updateProgress('event_name', event.target.value)
            }
            css={{ fontSize: 16, width: '50%'}}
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
  lineHeight:'18px',
  textOverflow: 'wrap',
  fontSize:'14px'
}
