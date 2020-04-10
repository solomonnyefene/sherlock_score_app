import api from '../api';
import Button from './button_with_icon';
import Card from './email_module_card';
import Humanize from '../features/humanize/components/activation_criteria';
import React from 'react';
import TextEditor from '../features/emails/components/show/content/text_editor';
import TitleSubtitle from './title_subtitle';
import { EmailSettingsHeader } from './email_settings_header';
import { useQuery, useMutation } from 'react-query';
import { injectStores } from '../lib/stores';

const stores = {
  scoresStore: 'scoresStore',
};

// Public: Display the account activation steps for a given score
//         and provide a way to edit their descriptions.
//
// intro           - An Object representing the raw DraftJS EditorState.
// onUpdatePreview - A Function that returns the HTML preview of all the
//                   steps` current content.
// save            - A Function that saves the activation and all the
//                   associated steps.
// scoreName       - String of the name of the score related to the activation
//                   we are editing.
// steps           - Map of the steps associated to the current activation.
//                   It is keyed on the step ID and the expected format of
//                   the value is:
//
//                   :description - Object in the DraftJS expected format to
//                                  render the WYSIWYG correctly.
//                   :id          - String of the ID of the step.
//                   :type        - String of the type of filter.
//
//                   Other keys that are acceptable are listed in
//                   FilterTree::Filter::FILTERS
//
// Returns React.Node
export const EmailModule = ({
  intro: initialIntro,
  onUpdatePreview = () => {},
  save = () => {},
  scoreName,
  steps: initialSteps = [],
}) => {
  const [intro, setIntro] = React.useState(initialIntro);
  let steps = initialSteps;
  const updateStep = (id) => (content) => {
    const step = steps.get(id);
    steps.set(id, { ...step, description: content });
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
              link="/"
              moduleName="Increase activation rate"
              scoreProfile={scoreName}
              subtitle="Include a helpful message to people who haven't met activation conditions"
              title="Dynamic email modules"
              titleLink="/emails/settings/modules"
            />
            <Button
              onClick={() =>
                save({
                  activation_steps_attributes: [...steps.values()].map(
                    ({ description, id, ...step }) => ({
                      description,
                      id,
                      filter: step,
                    })
                  ),
                  intro,
                })
              }
              variant="primary"
            >
              Save changes
            </Button>
          </div>
          <div
            className={[
              'bg-white shadow-md w-full',
              'border border-solid border-gray-400',
              'flex items-start justify-between',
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
                content={intro}
                className="h-24"
                noTitle
                onChange={setIntro}
              />
              <span className="text-base font-bold mt-12 mb-3">
                Select the activation conditions you'd like to help recipients
                meet
              </span>
              <p className="text-sm">
                For emails sent from <strong>{scoreName}</strong> score profile
              </p>
              <div>
                {steps.length === 0 && (
                  <h1 className="my-8 text-base">No activation steps found.</h1>
                )}
                {[...steps.values()].map((step) => (
                  <div className="my-4">
                    <Card
                      description={step.description}
                      onContentChange={updateStep(step.id)}
                      title={<Humanize scope={'account'} value={step} />}
                    />
                  </div>
                ))}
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
  const { data, status } = useQuery(
    ['activations', { scope: 'account' }],
    (key, { scope }) => api.get(`/app/scores/${id}/activations/${scope}`)
  );

  const [updateActivation] = useMutation((activation) =>
    api.put(`/app/activations/${data?.id}`, activation)
  );

  if (status === 'loading') return null;

  const steps = new Map(data.steps.map((step) => [step.id, step]));
  const { name } = scoresStore.scores.getScore(id);

  return (
    <EmailModule
      intro={data.intro}
      save={updateActivation}
      scoreName={name}
      steps={steps}
    />
  );
};

export default injectStores(stores)(WithData);
