import React from 'react';

import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/alerts/components/show/step';
import Step from 'features/emails/components/show/step';
import Select from './select';

const SenderRecipient = ({ stepData, stepProgress, scope, isEdit }) => {
  return (
    <Step
      number={3}
      title="Sender and Recipient"
      description="Start an email sequenece..."
      done={stepProgress.value}
      isEdit={isEdit}
    >
      <Section>
        <SectionTitle>Start an email sequence...</SectionTitle>
        <SectionContent>
          <Select label="From" options={[]} />
          {scope !== 'user' && <Select label="To" options={[]} />}
        </SectionContent>
      </Section>
    </Step>
  );
};

export default SenderRecipient;
