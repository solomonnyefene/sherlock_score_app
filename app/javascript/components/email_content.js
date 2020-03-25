import React from 'react';
import Step from '../features/emails/components/show/step';
import TextEditor from '../features/emails/components/show/content/text_editor';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Section } from '../features/alerts/components/show/step';
import { css } from './styling';

const EmailContent = ({
  isEdit,
  onUpdateContent,
  onUpdateSubject,
  progress,
}) => {
  const [title, setTitle] = React.useState();
  return (
    <Step done={progress} isEdit={isEdit} number={4} title="Content">
      <Section>
        <div className="flex flex-auto flex-col min-h-full mb-4">
          <div className="flex flex-row">
            <div className="flex flex-col items-center -ml-2 mr-4 mt-1">
              <div className="bg-black p-1 rounded-full" />
              <div className="bg-gray-300 h-full p-px" />
              <FontAwesomeIcon
                className="text-gray-500 text-xl"
                icon="plus-circle"
              />
            </div>
            <div className="flex flex-col h-full w-4/5 justify-between">
              <p className="font-bold mb-4 text-sm">
                Immediately after matching conditions
              </p>
              <div className="border-t border-l border-r border-solid border-gray-400 p-4">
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
                dataOptions={[{ key: 0, label: 'name' }]}
                hasData
                onChange={onUpdateContent}
              />
              <div className="font-bold mb-1 mt-4 text-sm text-gray-600">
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

export default EmailContent;
