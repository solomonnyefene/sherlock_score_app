import React from 'react';
import Select from './select';
import Step from 'features/emails/components/show/step';
import api from '../../../../../api';
import { Section, SectionContent } from 'features/actions/components/show/step';
import { useQuery } from 'react-query';

const fetchFrom = () =>
  api.get('/app/connection_authorizations/google-oauth2/connected_users');

const toOptions = [
  { label: 'User with the highest score', value: 'score' },
  { label: 'User with the highest activation', value: 'activation' },
  { label: 'Last active user', value: 'last_seen' },
  { label: 'First user who signed up', value: 'first_created' },
  { label: 'Last user who signed up', value: 'last_created' }
];

const SenderRecipient = ({ stepData, stepProgress, scope, isEdit }) => {
  const { data: { connected_users = [] } = {} } = useQuery(
    'connected_users/google-oauth2',
    fetchFrom
  );
  const from = connected_users.map(user => ({
    label: user.email,
    value: user.id
  }));

  return (
    <Step
      done={stepProgress.value}
      isEdit={isEdit}
      number={3}
      title="Sender and Recipient"
    >
      <Section>
        <SectionContent>
          <Select label="From" options={from} />
          {scope !== 'user' && <Select label="To" options={toOptions} />}
        </SectionContent>
      </Section>
    </Step>
  );
};

export default SenderRecipient;
