import React from 'react';
import Step from '../features/emails/components/show/step';
import TextEditor from './text_editor';
import api from '../api';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Section } from '../features/alerts/components/show/step';
import { useQuery } from 'react-query';

// Public: Display the WYSIWYG editor for emails.
//
// action          - String for email action, the value is either 'draft' or
//                   'send'.
// content         - An object containing the EditorState from DraftJS. This
//                   is used to rehydrate the editor component's state.
// isEdit          - Boolean to flag if the content is editable or not.
// onUpdateAction  - Function that is called when the `action` attribute is
//                   changed.
// onUpdateContent - Function that is called when the content of the editor is
//                   changed.
// onUpdateSubject - Function that is called when the subject field is changed.
// progress        - Boolean repesenting if this step is complete or not.
// subject         - String for the subject of the email.
// traits          - Object containing the traits formatted for the dropdown
//                   used to insert the placeholder variables for traits. The
//                   expected format is
//
//                   :label - String to display and insert into the content as
//                            the placeholder.
//
// Returns <React.Node>
const EmailContent = ({
  action,
  content,
  isEdit,
  onUpdateAction,
  onUpdateContent,
  onUpdateSubject,
  progress,
  subject,
  traits,
}) => {
  const [title, setTitle] = React.useState(subject);
  const updateAction = (event) => onUpdateAction(event.target.value);
  return (
    <Step
      done={progress}
      isEdit={isEdit}
      number={4}
      title="Content"
      preview={
        subject && (
          <p>
            <strong className="mr-2">Subject</strong>
            {subject}
          </p>
        )
      }
    >
      <Section>
        <div className="flex flex-auto flex-col min-h-full mb-4">
          <h3 className="text-lg font-bold mb-4">Outreach email will be...</h3>
          <div className="flex flex-row mb-8">
            <label className="items-center justify-center mr-8 text-sm">
              <input
                checked={action === 'draft'}
                className="mr-2"
                onChange={updateAction}
                name="email_action"
                type="radio"
                value="draft"
                data-testid="input"
              />
              Saved as a draft in your inbox
            </label>
            <label className="items-center justify-center text-sm">
              <input
                checked={action === 'send'}
                className="mr-2"
                name="email_action"
                onChange={updateAction}
                type="radio"
                value="send"
              />
              Sent to recipient
            </label>
          </div>
          <div className="flex flex-row">
            <div className="flex flex-col items-center -ml-2 mr-8 mt-1">
              <div className="bg-black p-1 rounded-full" />
              <div className="bg-gray-300 h-full p-px" />
              <FontAwesomeIcon
                className="text-gray-500 text-xl"
                icon="plus-circle"
              />
            </div>
            <div className="flex flex-col h-full w-4/5 justify-between">
              <p className="font-bold mb-8 text-sm">
                Immediately after matching conditions
              </p>
              <div className="shadow rounded-b">
                <div className="border-t border-l border-r border-solid border-gray-400 p-4 rounded-t">
                  <input
                    className="w-full"
                    onChange={(event) => {
                      setTitle(event.target.value);
                      onUpdateSubject(event.target.value);
                    }}
                    placeholder="Subject"
                    value={title}
                  />
                </div>
                <TextEditor
                  content={content}
                  dataOptions={traits}
                  hasData
                  onChange={onUpdateContent}
                />
              </div>
              <div className="font-bold mb-1 mt-8 text-sm text-gray-600">
                Add email to sequence
                <span className="bg-gray-700 font-normal mx-4 px-3 py-1 rounded text-xs text-white">
                  Coming soon!
                </span>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </Step>
  );
};


const WithData = (props) => {
  const { data = [] } = useQuery(['traits'], () => api.get(`/app/traits`));

  const mappedTraits = data.reduce((acc, item) => {
    const scope = item.scope === 'user' ? 'user' : 'account';
    const key = `${scope} traits`;

    return {
      ...acc,
      [key]: [
        ...(acc[key] || []),
        { label: `${scope}.${item.name}`, name: item.name },
      ],
    };
  }, {});

  const traits = {
    'dynamic blocks': [{ label: 'activation', name: 'Activation Steps' }],
    ...mappedTraits,
  };

  return <EmailContent traits={traits} {...props} />;
};

export default WithData;
