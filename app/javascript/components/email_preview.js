import api from '../api';
import Notification from 'components/notification';
import React from 'react';
import Step from '../features/emails/components/show/step';
import { debounce } from 'lodash';
import { LiveButton } from './live_button';
import { useMutation } from 'react-query';

// Public: Display a preview of the email content
//
//         We want a way of sending the current email data to the server
//         and then rendering the response as the preview of the email.
//
// body          - String containing the HTML version of the body.
// from          - String representing the email address of the sender.
// isLive        - Boolean representing if the email is live or not.
// pause         - Function to call when the Live button is pressed to pause
//                 the email.
// progress      - Boolean to mark the section as complete or not.
// recipientType - String representing the rule for determining which
//                 recipient to send the email to for account scoped
//                 triggers.
// save          - Function to call to save the object as it.
// setLive       - Function to call to make the object live.
// sendTest      - Function to call to send a test email.
// subject       - String for the subject line of the email.
//
// Return React.Node
export const EmailPreview = ({
  action,
  body = 'Write your email',
  from = 'Account owner',
  isLive,
  pause,
  progress,
  recipient_type: recipientType,
  save = () => {},
  sendTest = () => {},
  setLive = () => {},
  subject = 'Subject',
}) => (
  <Step done={progress} isEdit number={5} title="Preview and Status">
    <div className="flex h-full">
      <div className="flex-col w-3/4 p-8 border-r border-gray-400 border-solid">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold">
            Outreach email will be{' '}
            {action === 'send' ? 'sent to recipient' : 'saved as draft'}...
          </h1>
          <button
            className={[
              'flex-grow-0 px-6 py-2 text-gray-700 border border-gray-500 border-solid rounded-md',
              'hover:bg-yellow-400 active:bg-green-500 focus:outline-none',
            ].join(' ')}
            onClick={progress && sendTest}
          >
            Send test email
          </button>
        </div>
        <div className="flex text-sm my-4">
          <p className="mr-6">
            <strong>From: </strong>
            {from}
          </p>
          <p>
            <strong>To: </strong>
            {recipientType}
          </p>
        </div>
        <div className="border border-solid border-gray-400 shadow-md">
          <div className="p-4 border-b border-solid border-gray-400">
            <p className="text-sm">{subject}</p>
          </div>
          <div
            css={{
              '& > div': {
                marginBottom: '.5rem',
              },
              '& > div, ul, ol': {
                fontSize: 16,
                lineHeight: '1.4rem',
              },
              'ul, ol': {
                paddingLeft: 20,
                margin: '16px 0px',
              },
            }}
            className="p-4 text-sm"
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </div>
      </div>
      <div className="p-8 flex-1 text-gray-600">
        <h1 className="font-bold text-xl">Status</h1>
        {!progress && (
          <p className="text-base my-4">
            Please finish setting up your Outreach email
          </p>
        )}
        <LiveButton
          disabled={!progress}
          isLive={isLive}
          pause={pause}
          setLive={setLive}
        />
        <span className="mr-1 text-sm">
          Or{' '}
          <button className="mt-4 text-blue-600 underline" onClick={save}>
            Save and exit
          </button>
        </span>
      </div>
    </div>
  </Step>
);

const WithData = ({ email, ...props }) => {
  const notification = Notification.useNotification();
  const [formattedEmail, setFormattedEmail] = React.useState();
  const fetchPreview = (email) => api.post('/app/email_preview', { email });
  const [mutate] = useMutation(fetchPreview, {
    onSuccess: (data) => setFormattedEmail(data),
  });
  const updatePreview = React.useCallback(debounce(mutate, 500), []);

  React.useEffect(() => {
    if (!props.progress) return;
    updatePreview(email);
  }, [props.progress, email, updatePreview]);

  const emailTest = (email) => api.post('/app/email_test', { email });
  const [sendTest] = useMutation(emailTest, {
    onSuccess: ({ to }) => {
      notification.success(`Congrats! A test email has been sent to ${to}`);
    },
  });

  return (
    <EmailPreview
      {...props}
      {...formattedEmail?.email}
      sendTest={() => sendTest(email)}
    />
  );
};

export default WithData;
