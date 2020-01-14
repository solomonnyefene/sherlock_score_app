import React from 'react';
import { useBoolean, useInput } from 'react-hanger';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import Notification from 'components/notification';
import {
  faPlayCircle,
  faPauseCircle,
  faChevronDown
} from 'start_up/FontAwesome';
import some from 'lodash/some';
import { injectStores } from 'lib/stores';
import Sidebar from 'features/workflows/components/show/sidebar';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Dropdown from 'components/menu_dropdown';
import Button from 'components/button_with_icon';
import Channel from 'features/workflows/components/show/channel';
import Trigger from 'features/workflows/components/show/trigger/trigger.view';
import * as Triggers from 'features/workflows/components/show/trigger/index';
import Action from 'features/workflows/components/show/action';
import styles from './details.module.scss';
import PreviewStatus from './preview_status/preview_status';
import genericNotification from 'util/generic_notification';
import isValid from 'lib/is_valid';
import loadSteps from './helpers/load_steps';
import { track } from 'util/track';

const STEPS = [
  {
    key: 'connection',
    name: 'Connection'
  },
  {
    key: 'trigger',
    name: 'Trigger'
  },
  {
    key: 'action',
    name: 'Action'
  }
];

const Details = ({
  id,
  workflow = { scope: 'user' },
  scoresStore,
  saveWorkflow,
  deleteWorkflow,
  isEdit = false,
  history
}) => {
  const notification = Notification.useNotification();
  const isNewWorkflow = id === 'new';
  const workflowTitle = useInput(workflow.name);

  const isLive = useBoolean(workflow.live || isNewWorkflow);

  const steps = loadSteps(workflow, scoresStore);

  const getBodyTrack = () => ({
    'Workflow name': workflowTitle.value,
    'Delivery type': steps.channel.value.key,
    'Workflow type': steps.trigger.value.key,
    Action: steps.frequency.value.key
  });

  const analyticsTrack = name => track(name, getBodyTrack());

  const stepProgress = {
    connection: useBoolean(!isNewWorkflow),
    trigger: useBoolean(!isNewWorkflow),
    action: useBoolean(!isNewWorkflow)
  };

  const sidebarItems = STEPS.map(step => ({
    ...step,
    done: stepProgress[step.key].value
  }));

  const anyStepIncomplete = some(stepProgress, step => !step.value);
  const saveDisabled = anyStepIncomplete || !workflowTitle.value;

  let saveError;
  if (anyStepIncomplete) {
    saveError = 'Finish all steps';
  } else if (!workflowTitle.value) {
    saveError = 'Give your workflow a name';
  }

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

  const normalizeConnection = connection => {
    const _connection = {
      connection_authorization_id: connection.connectionAuthorizationId,
      connection: connection.key
    };

    const schemaValidate = [
      {
        key: 'connection',
        message: 'Please select a connection'
      }
    ];

    if (connection.key === 'slack') {
      _connection.slack_channel_id = connection.slackChannel.value;
      schemaValidate.push({
        key: 'slack_channel_id',
        message: 'Please select a Slack channel'
      });
    }

    return isValid(schemaValidate, _connection);
  };

  const normalizeAction = action => {
    const _action = {
      action: action.key
    };

    const schemaValidate = [
      {
        key: 'action',
        message: 'Please select a action'
      }
    ];

    return isValid(schemaValidate, _action);
  };

  const normalizeTraits = (trigger, traits) => {
    let scope = trigger[trigger.key].scope.value || workflow.scope || 'user';
    scope = scope === 'account' ? 'group' : scope;

    const display_traits = traits.display[scope]
      ? map(traits.display[scope], 'value')
      : null;

    return {
      display_traits
    };
  };

  const normalizeDefault = toggleLive => {
    const _workflow = {
      name: workflowTitle.value,
      live: toggleLive ? !isLive.value : isLive.value
    };

    if (!isNewWorkflow) {
      _workflow.id = id;
    }

    const schemaValidate = [
      {
        key: 'name',
        message: 'Please name your workflow'
      }
    ];

    return isValid(schemaValidate, _workflow);
  };

  const save = toggleLive => {
    try {
      const workflowToSave = {
        ...normalizeDefault(toggleLive),
        ...normalizeConnection(steps.channel.value),
        ...normalizeTrigger(steps.trigger.value),
        ...normalizeAction(steps.frequency.value),
        ...normalizeTraits(steps.trigger.value, steps.traits.value)
      };

      return saveWorkflow(workflowToSave, isNewWorkflow || isNil(toggleLive))
        .then(genericNotification.success(notification))
        .then(res => {
          if (isNewWorkflow) {
            analyticsTrack('Workflow saved');
          }
          return res;
        })
        .catch(genericNotification.error(notification));
    } catch (error) {
      notification.error(error.message);
    }
  };

  const onClickLiveButton = async () => {
    await save(true);

    isLive.setValue(!isLive.value);
  };

  const onClickEditButton = () => {
    history.push(`/workflows/${id}/edit`);
  };

  const ReturnButton = () =>
    isEdit ? (
      <Button
        key="cancel"
        text="Cancel"
        varienty="normal"
        onClick={() =>
          history.push(isNewWorkflow ? `/workflows/` : `/workflows/${id}`)
        }
      />
    ) : (
      <Button
        key="back"
        varienty="normal"
        text="Back"
        onClick={() => history.push('/workflows/')}
      />
    );

  const MoreActionsButton = () => {
    const moreActions = [
      {
        id: 'act_1',
        label: 'Delete',
        key: 'delete-action',
        onPress: () => deleteWorkflow(id)
      }
    ];

    const renderButton = () => (
      <Button key="more" varienty="outline" icon={faChevronDown} text="More" />
    );

    return (
      <Dropdown
        openLeft
        key="dropdown"
        leftOffset="-120px"
        options={moreActions}
        buttonComponent={renderButton()}
      />
    );
  };

  const LiveButton = () =>
    !isLive.value ? (
      <Button
        key="live"
        varienty="second"
        icon={faPlayCircle}
        text="Set Live"
        onClick={() => {
          onClickLiveButton();
          analyticsTrack('Workflow set live');
        }}
      />
    ) : (
      <Button
        key="pause"
        varienty="outline"
        icon={faPauseCircle}
        text="Pause"
        onClick={() => {
          onClickLiveButton();
          analyticsTrack('Workflow paused');
        }}
      />
    );

  const SaveButton = () =>
    isEdit ? (
      <Button
        key="save"
        children={isNewWorkflow ? 'Save and exit' : 'Save changes'}
        varienty="primary"
        disabled={saveDisabled}
        onClick={() => save()}
        tooltip={saveError}
      />
    ) : (
      <Button
        key="edit"
        varienty="outline"
        text="Edit workflow"
        onClick={onClickEditButton}
      />
    );

  const pageTitleBadge = () => {
    if (isNewWorkflow) {
      return { text: 'Draft', type: 'inverted' };
    }
    return isLive.value
      ? { text: 'Live', type: 'active' }
      : { text: 'Paused', type: 'inactive' };
  };

  return (
    <>
      <PageHeader
        actions={[
          <ReturnButton key="return-button" />,
          !isNewWorkflow && <MoreActionsButton key="more-actions-button" />,
          !isNewWorkflow && !isEdit && <LiveButton key="live-button" />,
          <SaveButton key="save-button" />
        ]}
        title={
          <PageTitle
            placeholder="Name your workflow"
            badges={[pageTitleBadge()]}
            editable
            {...workflowTitle.valueBind}
          />
        }
      />
      <div className={styles.container}>
        <div className={styles.sidebar}>
          <Sidebar showHelp items={sidebarItems} />
        </div>
        <div className={styles.steps}>
          <Channel
            isEdit={isEdit}
            stepData={steps.channel}
            stepProgress={stepProgress.connection}
          />
          {steps.channel.value.key && (
            <>
              <Trigger
                isEdit={isEdit}
                stepData={steps.trigger}
                stepProgress={stepProgress.trigger}
              />
              <Action
                isEdit={isEdit}
                stepData={steps.frequency}
                stepProgress={stepProgress.action}
                selectedConnection={steps.channel.value.key}
              />
              <PreviewStatus
                workflow={workflow}
                isEdit={isEdit}
                isLive={isLive}
                isNewWorkflow={isNewWorkflow}
                workflowTitle={workflowTitle}
                stepData={steps}
                SaveButton={SaveButton}
                stepProgress={stepProgress}
                analyticsTrack={analyticsTrack}
                selectedConnection={steps.channel.value.key}
                onClickLiveButton={onClickLiveButton}
                onSaveWorkflow={save}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
};

const stores = {
  scoresStore: 'scoresStore'
};

export default injectStores(stores)(Details);
