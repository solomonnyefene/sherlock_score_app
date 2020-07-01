import Modal from 'react-modal';
import React, { useEffect } from 'react';
import Select from 'react-select';
import { _css } from 'components/styling';
import Subheading from 'components/subheading';
import styles from 'features/filters/components/list_header.module.scss';
import Step from '../features/emails/components/show/step';
import api from '../api';
import {
  Section,
  SectionContent,
} from '../features/actions/components/show/step';
import { useQuery } from 'react-query';
import ExpressionTree from '../features/filters/containers/expression_tree';
import Segment from '../features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from '../features/segments/constants/defaults';

const createSegment = ({ operands, type = 'and' }) => {
  const segment = {
    scope: 'user',
    name: '',
    filter_definition: { type, operands },
  };

  return new Segment(null, { ...DEFAULT_SEGMENT, ...segment });
};

const customMatchedUsersValue = 'custom';
const toOptions = [
  { label: 'User with the highest score', value: 'score' },
  { label: 'User with the highest activation', value: 'activation_rate' },
  { label: 'Last active user', value: 'last_seen' },
  { label: 'First user who signed up', value: 'first_created' },
  { label: 'Last user who signed up', value: 'first_seen' },
  {
    label: 'User who matches custom conditions',
    value: customMatchedUsersValue,
  },
];

export const EmailSenderRecipient = ({
  from,
  isEdit,
  onUpdate,
  scope: originalScope,
  progress = false,
  stepData = {},
  to = false,
}) => {
  const scope = originalScope === 'account' ? 'group' : originalScope;
  const [segment] = React.useState(
    createSegment({ ...stepData.recipient_filter })
  );
  const [visible, setVisible] = React.useState(false);
  const advancedOptions = from.filter(({ value }) => value !== 'owner');
  const selectedSender = from.find(({ value }) => value === stepData.sender_id);
  const selectedRecipient = toOptions.find(
    ({ value }) => value === stepData.recipient_id
  );

  useEffect(() => {
    if (selectedRecipient) {
      const isCustom = selectedRecipient.value === customMatchedUsersValue;
      const value = isCustom
        ? {
            operands: segment.filter.toObject.operands,
            type: segment.filter.type,
          }
        : undefined;

      onUpdate('recipient_filter')({ value });
    }
  }, [selectedRecipient]);

  const handleExpressionTreeUpdate = () => {
    onUpdate('recipient_filter')({
      value: {
        operands: segment.filter.toObject.operands,
        type: segment.filter.type,
      },
    });
  };

  return (
    <Step
      done={progress}
      isEdit={isEdit}
      number={3}
      title="Sender and Recipient"
      preview={
        <Preview
          sender={selectedSender?.label}
          recipient={selectedRecipient?.label}
        />
      }
    >
      <Section>
        <SectionContent>
          <div className="relative flex items-center flex-auto w-4/5 my-4">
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
              <Modal
                className="p-4 mt-2 mr-1 bg-white border border-gray-400 border-solid rounded shadow-lg"
                isOpen={visible}
                onRequestClose={() => setVisible(false)}
                overlayClassName="fixed flex justify-center items-center inset-0 bg-black-transparent"
              >
                <p className="mb-3 text-base font-bold">
                  IF an account does not have an owner, then send from...
                </p>
                <Select
                  options={[
                    { label: 'Do not send', value: 'do_not_send' },
                    ...advancedOptions,
                  ]}
                />
              </Modal>
            </div>
          </div>
          {to && (
            <div className="flex items-center flex-auto w-4/5 my-4">
              <label className="flex-none w-16 font-bold">To</label>
              <Select
                className="w-3/4"
                onChange={onUpdate('recipient_id')}
                options={toOptions}
                value={selectedRecipient}
              />
            </div>
          )}

          {selectedRecipient &&
            selectedRecipient.value === customMatchedUsersValue && (
              <>
                <div className={customMatchedUsersOptions}>
                  <ExpressionTree
                    allEvents
                    editable
                    expressionTree={segment.filter}
                    operandsLimit={8}
                    onOperatorChange={handleExpressionTreeUpdate}
                    onUpdate={handleExpressionTreeUpdate}
                    options={{
                      listHeader: ExpressionTreeHeader,
                      allowDelete: true,
                    }}
                  />
                </div>
                <p className="mt-3 text-base">
                  * Note: This email could be sent to more than one user on this
                  account.
                </p>
              </>
            )}
        </SectionContent>
      </Section>
    </Step>
  );
};

const ExpressionTreeHeader = ({ children }) => {
  return (
    <div className={expressionHeaderStyles}>
      <Subheading>Matches &nbsp;</Subheading>
      <span className={styles.select}>{children}</span>
      <Subheading>&nbsp; conditions</Subheading>
    </div>
  );
};

const Preview = ({ sender, recipient }) => (
  <div>
    {sender && (
      <p>
        <strong className="mr-2">From</strong> {sender}
      </p>
    )}
    {recipient && (
      <p className="mt-2">
        <strong className="mt-2 mr-2">To</strong> {recipient}
      </p>
    )}
  </div>
);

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

const customMatchedUsersOptions = _css`
  border: 1px solid #dddddd;
  border-radius: 5px;
  padding: 15px;
`;

const expressionHeaderStyles = _css`
  display: flex;
  align-items: center;
`;

export default WithData;
