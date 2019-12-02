import React from 'react';
import Select from 'react-select';

import { injectStores } from 'lib/stores';
import { css } from 'components/styling';
import {
  Section,
  SectionTitle,
  SectionContent
} from 'features/alerts/components/show/step';
import Step from 'features/emails/components/show/step';

const SenderRecipient = ({ scoresStore, stepData, stepProgress, isEdit }) => {
  return (
    <Step
      number={3}
      title="Sender and Recipient"
      description="Start an email sequenece..."
      done={stepProgress.value}
      isEdit={isEdit}
    >
      <Section>
        <SectionTitle>Start and email sequence...</SectionTitle>
        <SectionContent>
          <Row>
            <Label>From</Label>
            <Select
              options={[]}
              css={css`
                width: 60%;
                margin-left: 20px;

                & > div > div > div:first-child {
                  overflow: visible;
                }
              `}
            />
          </Row>
          <Row>
            <Label>To</Label>
            <Select
              options={[]}
              css={css`
                width: 60%;
                margin-left: 20px;

                & > div > div > div:first-child {
                  overflow: visible;
                }
              `}
            />
          </Row>
        </SectionContent>
      </Section>
    </Step>
  );
};

const Row = props => (
  <div
    css={css`
      display: flex;
      width: 100%;
      align-items: center;
      margin: 10px 0;
    `}
    {...props}
  />
);

const Label = props => (
  <span
    css={css`
      width: 8%;
      font-weight: bold;
    `}
    {...props}
  />
);


const stores = {
  scoresStore: 'scoresStore'
};

export default injectStores(stores)(SenderRecipient);
