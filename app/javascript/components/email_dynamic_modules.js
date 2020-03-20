import React from 'react';
import Select from 'react-select';

import Card from '../features/emails/components/settings/email_card';
import TitleSubtitle from '../features/emails/components/settings/title_subtitle';
import { EmailSettingsHeader } from './email_settings_header';

export const EmailModules = () => {
  return (
    <>
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full">
        <div className="flex flex-col w-11/12">
          <div className="flex items-end justify-start mb-5">
            <TitleSubtitle
              title="Dynamic email modules"
              subtitle="Set up modules with dynamic data you can insert in emails."
              link="/modules"
            />
          </div>
          <div
            className={[
              'flex flex-col w-full items-center justify-between',
              'border border-solid border-gray-300',
              'shadow-md bg-white'
            ].join(' ')}
          >
            <div className="w-full flex items-center box-border font-bold p-6 border-b border-solid border-gray-300">
              Configure modules for emails sent from
              <Select className="mx-3 w-64" placeholder="select" />
              scoring profile
            </div>
            <div className="w-full flex flex-wrap justify-start p-6 pb-40">
              <Card
                className="mr-8 mb-6"
                title="Increase activation rate"
                text="Include a helpful message to people who haven't met activation conditions"
                emoji="🚀"
                linkLabel="Configure →"
                link="/emails/settings/modules/1"
              />
              <Card
                className="mr-8 mb-6"
                title="Another module"
                text="Include a helpful message to people who haven't met activation conditions"
                emoji="🚀"
                linkLabel="Coming soon"
                link="/"
                disabled
              />
              <Card
                className="mr-8 mb-6"
                title="Have an idea?"
                text="What else would you like to see?"
                emoji="🤔"
                linkLabel="Let us know!"
                link="/"
                secondary
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
