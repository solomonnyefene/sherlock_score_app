import api from 'api';
import Button from 'components/button_with_icon';
import Card from './email_module_card';
import Humanize from 'features/humanize/components/activation_criteria';
import React, { useState } from 'react';
import TextEditor from 'features/emails/components/show/content/text_editor';
import TitleSubtitle from './title_subtitle';
import { _css } from 'components/styling';
import { EmailSettingsHeader } from 'components/email_settings_header';
import { useQuery, useMutation } from 'react-query';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore',
};

const Index = ({ activations = [], onUpdatePreview, scoreProfile }) => {
  const [contents, setContents] = useState({});
  const updateContent = (id) => (content) => {
    setContents((prev) => ({ ...prev, [id]: content }));
  };
  const updatePreview = () => {
    const emailData = Object.values(contents);
    onUpdatePreview(emailData);
  };

  return (
    <>
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full pb-16">
        <div className="flex flex-col w-11/12">
          <div className="flex items-end justify-between w-full mb-5">
            <TitleSubtitle
              title="Dynamic email modules"
              titleLink="/emails/settings/modules"
              moduleName="Increase activation rate"
              subtitle="Include a helpful message to people who haven't met activation conditions"
              link="/"
              scoreProfile={scoreProfile}
            />
            <Button varienty="primary">Save changes</Button>
          </div>
          <div
            className={[
              'flex items-start justify-between',
              'shadow-md border border-solid border-gray-400 bg-white w-full',
            ].join(' ')}
          >
            <div
              className={[
                'flex flex-col flex-grow-0 flex-shrink-0 justify-start',
                'box-border border-r border-solid border-gray-400 px-8 w-3/5',
              ].join(' ')}
            >
              <span className="text-base font-bold mt-8 mb-4">Intro text</span>
              <TextEditor
                className="h-24"
                noTitle
                onChange={updateContent('intro')}
              />
              <span className="text-base font-bold mt-12 mb-3">
                Select the activation conditions you'd like to help recipients
                meet
              </span>
              <p className="text-sm">
                For emails sent from <strong>Trial Accounts</strong> score
                profile
              </p>
              <div>
                {activations.length ? (
                  activations.map((item) => (
                    <div className="my-4">
                      <Card
                        title={<Humanize value={item} scope={'account'} />}
                        onContentChange={updateContent(item[item.type])}
                      />
                    </div>
                  ))
                ) : (
                  <h1 className="my-8 text-base">No conditions found.</h1>
                )}
              </div>
            </div>
            <div className="flex flex-col flex-1 justify-start box-border px-8">
              <span className="text-base font-bold mt-8 mb-4">
                Email Preview
              </span>
              <p className="text-base mb-4">
                Preview how the module will look in an email
              </p>
              <p className="text-base mb-6">
                Recipients will only see the task text for any conditions they
                have NOT yet met
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const WithData = ({ id, scoresStore }) => {
  const { data = [], status } = useQuery('email_activations', () =>
    api.get(`/app/scores/${id}/activations`)
  );

  const updatePreview = (params) => api.put('/app/product', params);
  const [mutate] = useMutation(updatePreview);

  if (status === 'loading') return null;

  const accountSteps = data.find((item) => item.scope === 'account');
  const mappedSteps = accountSteps?.steps.map((item, index) => ({
    ...item,
    position: index,
  }));
  const scoreProfile = scoresStore.scores.getScore(id);

  return (
    <Index
      activations={mappedSteps}
      onUpdatePreview={mutate}
      scoreProfile={scoreProfile.name}
    />
  );
};

export default injectStores(stores)(WithData);
