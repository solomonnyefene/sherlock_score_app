import ButtonWithIcon from './button_with_icon';
import React from 'react';
import Step from '../features/emails/components/show/step';
import api from '../api';
import { useMutation } from 'react-query';

// Public: Display a preview of the email content
//
//         We want a way of sending the current email data to the server
//         and then rendering the response as the preview of the email.
//
//         This will insert variables into the body using example data.
//
// handleSetLive - Function to call when the Live button is pressed.
// progress      - Boolean to mark the section as complete or not.
//
// Return React.Node
export const EmailPreview = ({
  body = 'Write your email',
  from = 'Account owner',
  handleSetLive = () => {},
  progress,
  sendTest = () => {},
  subject = 'Subject',
}) => (
  <Step done={progress} isEdit number={5} title="Preview and Status">
    <div className="flex h-full">
      <div className="w-3/4 flex-col border-r border-solid border-gray-400 p-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="font-bold text-xl">
            Outreach email will be saved as draft...
          </h1>
          <button
            className="text-gray-600 py-2 px-6 border rounded-md border-solid border-gray-500 flex-grow-0"
            onClick={sendTest}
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
            User who matches custom conditions
          </p>
        </div>
        <div className="border border-solid border-gray-400 shadow-md">
          <div className="p-4 border-b border-solid border-gray-400">
            <p className="text-sm">{subject}</p>
          </div>
          <div
            css={{
              '& > div': {
                fontSize: 16,
                lineHeight: '1.4rem',
                paddingBottom: '.5rem',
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
        <ButtonWithIcon
          icon="play-circle"
          iconColor="#FFF"
          onClick={handleSetLive}
          variant="second"
        >
          Set Live
        </ButtonWithIcon>
        <p className="text-sm mt-4">Or Save and exit</p>
      </div>
    </div>
  </Step>
);

const WithData = ({ email, ...props }) => {
  const [formattedEmail, setFormattedEmail] = React.useState();
  const fetchPreview = (email) => api.post('/app/email_preview', { email });
  const [mutate] = useMutation(fetchPreview);
  React.useEffect(() => {
    if (!props.progress) return;
    mutate(email, { onSuccess: (data) => setFormattedEmail(data) });
  }, [props.progress, email, mutate]);

  const emailTest = (email) => api.post('/app/email_test', { email });
  const [sendTest] = useMutation(emailTest);

  return (
    <EmailPreview
      {...props}
      {...formattedEmail?.email}
      sendTest={() => sendTest(email)}
    />
  );
};

export default WithData;
