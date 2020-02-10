import React from 'react';
import isNil from 'lodash/isNil';
import map from 'lodash/map';
import some from 'lodash/some';
import { Link } from 'react-router-dom';
import { useBoolean, useInput } from 'react-hanger';

import * as Triggers from 'features/workflows/components/show/trigger/index';
import Action from 'features/workflows/components/show/action';
import Button from 'components/button_with_icon';
import Channel from 'features/workflows/components/show/channel';
import Dialog from 'components/dialog';
import Dropdown from 'components/menu_dropdown';
import Notification from 'components/notification';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import PreviewStatus from './preview_status/preview_status';
import Sidebar from 'features/workflows/components/show/sidebar';
import Trigger from 'features/workflows/components/show/trigger/trigger.view';
import genericNotification from 'util/generic_notification';
import isValid from 'lib/is_valid';
import loadSteps from './helpers/load_steps';
import styles from './details.module.scss';
import {
  faPlayCircle,
  faPauseCircle,
  faChevronDown
} from 'start_up/FontAwesome';
import { injectStores } from 'lib/stores';
import { titleize } from 'util/format';
import { track } from 'util/track';

const STEPS = [
  {
    key: 'trigger',
    name: 'Trigger'
  },
  {
    key: 'connection',
    name: 'Connection'
  },
  {
    key: 'action',
    name: 'Action'
  }
];

const PAID_CONNECTIONS = ['hubspot', 'webhook', 'intercom'];

const Details = ({
  currentUserStore,
  deleteWorkflow,
  history,
  id,
  isEdit = false,
  saveWorkflow,
  scoresStore,
  traitsStore,
  workflow
}) => {
  const [user, setUser] = React.useState({ currentPlan: null });
  const [showDialog, setShowDialog] = React.useState(false);
  const notification = Notification.useNotification();
  const isNewWorkflow = id === 'new';
  const workflowTitle = useInput(workflow ? workflow.alert.name : '');

  React.useEffect(() => {
    const startUser = async () => {
      const userData = await currentUserStore.load();
      setUser(userData);
    };
    startUser();
  }, [currentUserStore]);

  const isLive = useBoolean(workflow && workflow.alert.live && !isNewWorkflow);

  const steps = loadSteps(workflow, scoresStore, traitsStore);

  const getBodyTrack = () => ({
    'Action name': workflowTitle.value,
    'Delivery type': steps.channel.value.key,
    'Action type': steps.trigger.value.key,
    Action: steps.action.value.key
  });

  const trackSpecificSaved = connection => {
    const specificTitle = 'Action saved';
    const specificPayload = { Type: titleize(connection) };

    track(specificTitle, specificPayload);
  };

  const trackAnySaved = connection => {
    const title = `Action saved - ${titleize(connection)}`;
    const payload = connection === 'slack' ? getBodyTrack() : {};

    track(title, payload);
  };

  const stepProgress = {
    trigger: useBoolean(!isNewWorkflow),
    connection: useBoolean(!isNewWorkflow),
    action: useBoolean(!isNewWorkflow)
  };

  const sidebarItems = STEPS.map(step => ({
    ...step,
    done: stepProgress[step.key].value
  }));

  const isUserPlanAble =
    user.currentPlan &&
    (user.currentPlan.includes('mycroft') ||
      user.currentPlan.includes('sherlock'));

  const premiumChannel =
    PAID_CONNECTIONS.includes(steps.channel.value.key) &&
    steps.channel.value.key &&
    !isUserPlanAble;

  const anyStepIncomplete = some(stepProgress, step => !step.value);
  const saveDisabled =
    anyStepIncomplete || !workflowTitle.value || Boolean(premiumChannel);

  let saveError;
  if (anyStepIncomplete) {
    saveError = 'Finish all steps';
  } else if (!workflowTitle.value) {
    saveError = 'Give your action a name';
  }

  const save = toggle => {
    const trigger = steps.trigger.value;
    try {
      const workflowToSave = {
        alert: {
          ...normalizeDefault({
            id: id,
            isNewWorkflow,
            live: toggle ? !isLive.value : isLive.value,
            title: workflowTitle.value
          }),
          ...normalizeTrigger(steps.trigger.value),
          ...normalizeFrequency(steps.action.value),
          ...normalizeTraits({
            scope:
              trigger[trigger.key].scope.value ||
              trigger[trigger.key].scope ||
              workflow.alert.scope,
            traits: steps.traits.value
          })
        },
        target: {
          ...normalizeConnection(steps.channel.value, steps.action.value.detail)
        }
      };

      return saveWorkflow(workflowToSave, isNewWorkflow || isNil(toggle))
        .then(genericNotification.success(notification))
        .then(res => {
          trackSpecificSaved(steps.channel.value.key);
          trackAnySaved(steps.channel.value.key);

          return res;
        })
        .catch(genericNotification.error(notification));
    } catch (error) {
      notification.error(error.message);
    }
  };

  const toggleLive = async () => {
    await save(true);

    isLive.setValue(!isLive.value);
  };

  const MoreActionsButton = () => {
    const moreActions = [
      {
        id: 'act_1',
        label: 'Delete',
        key: 'delete-action',
        onPress: () => setShowDialog(true)
      }
    ];

    const MoreButton = () => (
      <Button key="more" varienty="outline" icon={faChevronDown} text="More" />
    );

    return (
      <Dropdown
        buttonComponent={<MoreButton />}
        key="dropdown"
        leftOffset="-120px"
        openLeft
        options={moreActions}
      />
    );
  };

  const pageTitleBadge = () => {
    if (isNewWorkflow) {
      return { text: 'Draft', type: 'inverted' };
    }
    return isLive.value
      ? { text: 'Live', type: 'active' }
      : { text: 'Paused', type: 'inactive' };
  };

  const SaveButton = () =>
    isEdit ? (
      <Button
        key="save"
        children={isNewWorkflow ? 'Save and exit' : 'Save changes'}
        varienty="outline"
        disabled={saveDisabled}
        onClick={() => !saveDisabled && save()}
        tooltip={saveError}
      />
    ) : (
      <Link to={`/workflows/${id}/edit`}>
        <Button key="edit" varienty="outline" text="Edit action" />
      </Link>
    );

  const confirmDeleteDialog = () => {
    deleteWorkflow(id);
  };

  return (
    <>
      <Dialog
        message="Are you sure you want to delete action?"
        onConfirm={confirmDeleteDialog}
        onClose={() => setShowDialog(false)}
        opened={showDialog}
        title="Confirm"
      />
      <PageHeader
        actions={[
          <ReturnButton id={id} isEdit={isEdit} key="return-button" />,
          !isNewWorkflow && <MoreActionsButton key="more-actions-button" />,
          !isNewWorkflow && !isEdit && (
            <LiveButton
              analyticsTrack={track}
              isLive={isLive.value}
              onClick={toggleLive}
            />
          ),
          <SaveButton key="save-button" />
        ]}
        title={
          <PageTitle
            badges={[pageTitleBadge()]}
            editable
            placeholder="Name your action"
            {...workflowTitle.valueBind}
          />
        }
      />
      <div className={styles.container}>
        <div className={styles.sidebar}>
          <Sidebar showHelp items={sidebarItems} />
        </div>
        <div className={styles.steps}>
          <Trigger
            isEdit={isEdit}
            stepData={steps.trigger}
            stepProgress={stepProgress.trigger}
          />
          {steps.trigger.value.key && (
            <>
              <Channel
                isEdit={isEdit}
                stepData={steps.channel}
                stepProgress={stepProgress.connection}
                premiumChannel={premiumChannel}
                showPremium={!isUserPlanAble}
                analyticsTrack={track}
              />
              <Action
                isEdit={isEdit}
                selectedConnection={steps.channel.value.key}
                stepData={steps.action}
                stepProgress={stepProgress.action}
              />
              <PreviewStatus
                SaveButton={SaveButton}
                isEdit={isEdit}
                isLive={isLive}
                isNewWorkflow={isNewWorkflow}
                onClickLiveButton={toggleLive}
                onSaveWorkflow={save}
                premiumChannel={premiumChannel}
                stepData={steps}
                stepProgress={stepProgress}
                workflow={workflow ? workflow.alert : {}}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

const ReturnButton = ({ id = null, isEdit, isNewWorkflow }) => (
  <Link to={`/workflows${isNewWorkflow && id ? '/' + id : ''}`}>
    <Button key="return" text={isEdit ? 'Cancel' : 'Back'} varienty="normal" />
  </Link>
);

const LiveButton = ({ isLive, onClick }) => {
  const props = {
    text: isLive ? 'Pause' : 'Set Live',
    varienty: isLive ? 'outline' : 'second'
  };
  return (
    <Button
      icon={isLive ? faPauseCircle : faPlayCircle}
      key="live"
      onClick={onClick}
      {...props}
    />
  );
};

const normalizeFrequency = ({ key = 'realtime' }) => {
  const _frequency = {
    frequency: key
  };

  const schemaValidate = [
    {
      key: 'frequency',
      message: 'Please select a frequency'
    }
  ];

  if (key === 'create_task' || key === 'url') {
    _frequency.frequency = 'realtime';
  }

  return isValid(schemaValidate, _frequency);
};

const normalizeTrigger = trigger => {
  const baseSchemaValidate = [
    {
      key: 'score_id',
      message: 'Please select a score profile'
    },
    {
      key: 'filter_type',
      message: 'Please select a trigger'
    }
  ];

  const base = {
    score_id: trigger.scoreProfile.value,
    filter_type: trigger.key
  };

  return {
    ...isValid(baseSchemaValidate, base),
    ...Triggers[trigger.key].mapToRequest(trigger)
  };
};

const normalizeConnection = (connection, action) => {
  const _connection = {
    connection_authorization_id: connection.connectionAuthorizationId,
    detail: {},
    name: connection.key
  };

  if (connection.key === 'webhook') {
    _connection.detail = { ...action };
    return isValid([], _connection);
  }

  const schemaValidate = [
    {
      key: 'connection_authorization_id',
      message: 'Please select a connection'
    }
  ];

  if (connection.key === 'slack') {
    _connection.channel_id = _connection.detail.channel_id =
      connection.slackChannel.value;
    schemaValidate.push({
      key: 'channel_id',
      message: 'Please select a Slack channel'
    });
  }

  if (connection.key === 'hubspot') {
    _connection.detail = { ...action };
  }

  return isValid(schemaValidate, _connection);
};

const normalizeTraits = ({ scope = 'user', traits }) => {
  scope = scope === 'account' ? 'group' : scope;

  const display_traits = traits.display[scope]
    ? map(traits.display[scope], 'value')
    : null;

  return {
    display_traits
  };
};

const normalizeDefault = ({ id, isNewWorkflow, live, title: name }) => {
  const _workflow = {
    live,
    name: name || 'Unnamed action'
  };

  if (!isNewWorkflow) {
    _workflow.id = id;
  }

  const schemaValidate = [
    {
      key: 'name',
      message: 'Please name your action'
    }
  ];

  return isValid(schemaValidate, _workflow);
};

const stores = {
  currentUserStore: 'currentUserStore',
  scoresStore: 'scoresStore',
  traitsStore: 'traitsStore'
};

export default injectStores(stores)(Details);
