import React from 'react';
import Select from 'react-select';
import Step from '../features/emails/components/show/step';
import api from '../api';
import {
  Section,
  SectionContent,
} from '../features/actions/components/show/step';
import { useQuery } from 'react-query';

const toOptions = [
  { label: 'User with the highest score', value: 'score' },
  { label: 'User with the highest activation', value: 'activation_rate' },
  { label: 'Last active user', value: 'last_seen' },
  { label: 'First user who signed up', value: 'first_created' },
  { label: 'Last user who signed up', value: 'first_seen' },
];

export const EmailSenderRecipient = ({
  from,
  isEdit,
  onUpdate,
  progress = false,
  stepData = {},
  to = false,
}) => {
  const [visible, setVisible] = React.useState(false);
  const advancedOptions = from.filter(({ value }) => value !== 'owner');
  const selectedSender = from.find(({ value }) => value === stepData.sender_id);
  const selectedRecipient = toOptions.find(
    ({ value }) => value === stepData.recipient_id
  );

  return (
    <Step
      done={progress}
      isEdit={isEdit}
      number={3}
      title="Sender and Recipient"
    >
      <Section>
        <SectionContent>
          <div className="flex flex-auto w-4/5 items-center my-4 relative">
            <label className="flex-none w-16 font-bold">From</label>
            <Select
              className="w-3/4"
              onChange={onUpdate('sender_id')}
              options={from}
              value={selectedSender}
            />
            <div className="ml-4">
              <span
                className="cursor-pointer"
                onClick={() => setVisible(!visible)}
              >
                Advanced
              </span>
              <div
                className={[
                  !visible
                    ? 'opacity-0 pointer-events-none'
                    : 'opacity-100  pointer-events-auto',
                  'absolute right-0',
                  'bg-white',
                  'border border-gray-400 border-solid rounded',
                  'mr-1 p-4 mt-2',
                  'transform translate-x-24',
                  'shadow-lg',
                  'transition-opacity ease-in-out duration-300',
                  'z-50',
                ].join(' ')}
              >
                <p className="text-base font-bold mb-3">
                  IF an account does not have an owner, then send from...
                </p>
                <Select
                  options={[
                    { label: 'Do not send', value: 'do_not_send' },
                    ...advancedOptions,
                  ]}
                />
              </div>
            </div>
          </div>
          {to && (
            <div className="flex flex-auto w-4/5 items-center my-4">
              <label className="flex-none w-16 font-bold">To</label>
              <Select
                className="w-3/4"
                onChange={onUpdate('recipient_id')}
                options={toOptions}
                value={selectedRecipient}
              />
            </div>
          )}
        </SectionContent>
      </Section>
    </Step>
  );
};

const fetchFrom = () =>
  api.get('/app/connection_authorizations/google-oauth2/connected_users');

const WithData = ({ to, ...props }) => {
  const { data: { connected_users: connectedUsers = [] } = {} } = useQuery(
    'connected_users/google-oauth2',
    fetchFrom
  );

  const ownerType = to ? 'Account' : 'User';
  const from = [{ label: `${ownerType} Owner`, value: 'owner' }].concat(
    connectedUsers.map((user) => ({
      label: user.email,
      value: user.id,
    }))
  );

  return <EmailSenderRecipient {...props} from={from} to={to} />;
};

export default WithData;
