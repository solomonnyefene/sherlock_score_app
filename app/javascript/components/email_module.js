import api from '../api';
import Button from './button_with_icon';
import Card from './email_module_card';
import debounce from 'lodash/debounce';
import Humanize from '../features/humanize/components/activation_criteria';
import Notification from './notification';
import React from 'react';
import TextEditor from './text_editor';
import TitleSubtitle from './title_subtitle';
import { EmailSettingsHeader } from './email_settings_header';
import { useQuery, useMutation } from 'react-query';
import { injectStores } from '../lib/stores';
import { track } from '../util/track';

const stores = {
  scoresStore: 'scoresStore',
};

const getPayload = (steps, intro) => ({
  activation_steps_attributes: [...steps.values()].map(
    ({ active, description, id, ...step }) => ({
      active,
      description,
      id,
      filter: step,
    })
  ),
  intro,
});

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
  preview,
  save = () => {},
  scoreName,
  steps: initialSteps,
}) => {
  const [intro, setIntro] = React.useState(initialIntro);
  const [steps, setSteps] = React.useState(initialSteps);
  const handleSave = () => save(getPayload(steps, intro));
  const updateStep = (id) => ({ active, description }) => {
    const newSteps = new Map(steps);
    const step = newSteps.get(id);
    newSteps.set(id, { ...step, active, description });
    setSteps(newSteps);
  };
  React.useEffect(() => {
    onUpdatePreview(getPayload(steps, intro));
  }, [onUpdatePreview, steps, intro]);
  return (
    <>
      <EmailSettingsHeader />
      <div className="flex flex-col items-center w-full pb-16">
        <div className="flex flex-col w-11/12">
          <div className="flex items-end justify-between w-full mb-5">
            <TitleSubtitle
              link="https://support.sherlockscore.com/en/articles/3975721-creating-dynamic-content-blocks-for-outreach-emails"
              moduleName="Increase activation rate"
              scoreProfile={scoreName}
              subtitle="Include a helpful message to people who haven't met activation conditions"
              title="Dynamic email modules"
              titleLink="/emails/settings/modules"
            />
            <Button data-testid="save-button" onClick={handleSave} variant="primary">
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
              <span className="mt-8 mb-4 text-base font-bold">Intro text</span>
              <TextEditor
                content={intro}
                className="h-24"
                noTitle
                data-testid="text-editor"
                onChange={setIntro}
              />
              <span className="mt-12 mb-3 text-base font-bold">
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
                      data-testid="card"
                      active={step.active}
                      description={step.description}
                      onContentChange={updateStep(step.id)}
                      title={<Humanize scope={'account'} value={step} />}
                    />
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-start flex-1 px-8 box-border">
              <span className="mt-8 mb-4 text-base font-bold">
                Email Preview
              </span>
              <p className="mb-4 text-base">
                Preview how the module will look in an email
              </p>
              <p className="mb-6 text-base">
                Recipients will only see the task text for any conditions they
                have NOT yet met
              </p>
              <div className="p-4 leading-snug border border-gray-400 border-solid">
                <div className="w-full h-3 mb-2 bg-gray-200 rounded" />
                <div className="w-4/5 h-3 mb-2 bg-gray-200 rounded" />
                <div
                  css={{
                    '& > div': {
                      margin: '.5rem 0px',
                    },
                    '& > div, ul, ol': {
                      fontSize: 16,
                      lineHeight: '1.4rem',
                    },
                    'ul, ol': {
                      paddingLeft: 20,
                    },
                  }}
                  className="pl-2 my-4"
                  dangerouslySetInnerHTML={{
                    __html: preview?.html,
                  }}
                />
                <div className="w-full h-3 mb-2 bg-gray-200 rounded" />
                <div className="w-1/3 h-3 mb-2 bg-gray-200 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
const WithData = ({ id, scoresStore }) => {
  const notification = Notification.useNotification();
  const { data, status } = useQuery(
    ['activations', { id, scope: 'account' }],
    (_key, { scope }) => api.get(`/app/scores/${id}/activations/${scope}`)
  );
  const [updateActivation] = useMutation(
    (activation) => api.put(`/app/activations/${data?.id}`, activation),
    {
      onSuccess: () => {
        track('Dynamic module saved', { type: 'Activation rate' });
        notification.success('Congrats! Your criteria has been saved.');
      },
    }
  );
  const [updatePreview, { data: preview }] = useMutation((activation) =>
    api.post(`/app/activations/${data?.id}/preview`, activation)
  );
  const onUpdatePreview = React.useCallback(debounce(updatePreview, 500), []);

  if (status === 'loading') return null;

  const steps = new Map(data.steps.map((step) => [step.id, step]));
  const { name } = scoresStore.scores.getScore(id);

  return (
    <EmailModule
      intro={data.intro}
      onUpdatePreview={onUpdatePreview}
      preview={preview}
      save={updateActivation}
      scoreName={name}
      steps={steps}
    />
  );
};

export default injectStores(stores)(WithData);
