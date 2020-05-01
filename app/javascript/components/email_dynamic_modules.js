import React, { useState } from 'react';
import Select from 'react-select';

import Card from './email_card';
import TitleSubtitle from './title_subtitle';
import { EmailSettingsHeader } from './email_settings_header';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore',
};

export const EmailModules = ({ scoreProfiles }) => {
  const [scoreId, setScoreId] = useState();
  const handleChange = ({ value }) => setScoreId(value);

  return (
    <>
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full">
        <div className="flex flex-col w-11/12">
          <div className="flex items-end justify-start mb-5">
            <TitleSubtitle
              title="Dynamic email modules"
              subtitle="Set up modules with dynamic data you can insert in emails."
              link="https://support.sherlockscore.com/en/articles/3975721-creating-dynamic-content-blocks-for-outreach-emails"
            />
          </div>
          <div
            className={[
              'flex flex-col w-full items-center justify-between',
              'border border-solid border-gray-300',
              'shadow-md bg-white',
            ].join(' ')}
          >
            <div className="w-full flex items-center box-border font-bold p-6 border-b border-solid border-gray-300">
              Configure modules for emails sent from
              <Select
                className="mx-3 w-64"
                placeholder="select"
                options={scoreProfiles}
                onChange={handleChange}
              />
              scoring profile
            </div>
            {scoreId && (
              <div className="w-full flex flex-wrap justify-start p-6 pb-40">
                <Card
                  className="mr-8 mb-6"
                  title="Activation steps"
                  text="Dynamically create a list of any Activation steps that an account has not completed to insert into an email. Learn more."
                  emoji="🚀"
                  linkLabel="Configure →"
                  link={`/emails/settings/modules/${scoreId}`}
                />
                <Card
                  className="mr-8 mb-6"
                  title="Have an idea for a new module?"
                  text="Want to insert something else into your emails?"
                  emoji="🤔"
                  linkLabel="Let us know!"
                  href="mailto:support@sherlockscore.com"
                  secondary
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

const WithData = ({ scoresStore }) => {
  const scores = scoresStore.scores.items.map((score) => ({
    value: score.id,
    label: score.name,
  }));

  return <EmailModules scoreProfiles={scores} />;
};

export default injectStores(stores)(WithData);
