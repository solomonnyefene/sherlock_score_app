import React from 'react';
import Select from './select';
import Step from 'features/emails/components/show/step';
import {
  Section,
  SectionContent,
  SectionTitle
} from 'features/actions/components/show/step';

const SenderRecipient = ({ stepData, stepProgress, scope, isEdit }) => {
  return (
    <Step
      done={stepProgress.value}
      isEdit={isEdit}
      number={3}
      title="Sender and Recipient"
    >
      <Section>
        <SectionContent>
          <Select label="From" options={[]} />
          {scope !== 'user' && <Select label="To" options={[]} />}
        </SectionContent>
      </Section>
    </Step>
  );
};

export default SenderRecipient;
