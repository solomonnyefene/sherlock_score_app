import React from 'react';
import Step from '../features/emails/components/show/step';
import ButtonWithIcon from './button_with_icon';
import { Section } from '../features/alerts/components/show/step';

const EmailContent = ({ isEdit, handleSetLive, progress }) => {
  return (
    <Step done={progress} isEdit={isEdit} number={5} title="Preview and Status">
      <Section>
        <div className="flex justify-between -m-8 h-full">
          <div className="w-3/4 flex-initial p-8 pb-12 border-r border-solid border-gray-400">
            <h1 className="font-bold text-xl mb-5">
              Outreach email will be saved as draft...
            </h1>
            <div className="flex w-full mb-4 text-sm">
              <p className="flex-initial mr-6">
                <strong>From: </strong>Account owner
              </p>
              <p className="flex-1">
                <strong>To: </strong>User who matches custom conditions
              </p>
            </div>
            <div className="w-full border border-solid border-gray-400 shadow-md">
              <div className="p-4 border-b border-solid border-gray-400">
                <p className="text-gray-500 text-sm">Subject</p>
              </div>
              <div className="p-4 h-32">
                <p className="text-gray-500 text-sm">Write your email</p>
              </div>
            </div>
          </div>
          <div className="p-8 flex-1 text-gray-600">
            <h1 className="font-bold text-xl mb-4">Status</h1>
            <p className="text-base mb-4">
              Please finish setting up your Outreach email
            </p>
            <ButtonWithIcon
              icon="play-circle"
              iconColor="#FFF"
              varienty="second"
              onClick={handleSetLive}
            >
              Set Live
            </ButtonWithIcon>
            <p className="text-sm mt-4">Or Save and exit</p>
          </div>
        </div>
      </Section>
    </Step>
  );
};

export default EmailContent;
