import React, { useContext } from 'react';
import isNil from 'lodash/isNil';
import map from 'lodash/map';
import some from 'lodash/some';
import get from 'lodash/get';
import { Link } from 'react-router-dom';
import { useBoolean, useInput } from 'react-hanger';

import * as Triggers from 'features/actions/components/show/trigger';
import AccessWarning from 'components/access_warning';
import Action from 'features/actions/components/show/action';
import Button from 'components/button_with_icon';
import Channel from 'features/actions/components/show/channel';
import Dialog from 'components/dialog';
import Dropdown from 'components/menu_dropdown';
import Notification from 'components/notification';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import PlanUpgradeModal from '../../../../components/plan_upgrade_modal';
import PreviewStatus from './preview_status/preview_status';
import Sidebar from '../../../../components/sidebar';
import Trigger from 'features/actions/components/show/trigger/trigger.view';
import genericNotification from 'util/generic_notification';
import isValid from 'lib/is_valid';
import loadSteps from './helpers/load_steps';
import styles from './details.module.scss';
import { AccountContext } from '../../../../lib/context';
import {
  faPlayCircle,
  faPauseCircle,
  faChevronDown,
} from 'start_up/FontAwesome';
import { injectStores } from 'lib/stores';
import { titleize } from 'util/format';
import { track } from 'util/track';
import { useRole } from 'lib/hooks/useRole';
import Authenticate from './Authenticate';
import qs from 'qs';
import Tabs from 'components/tabs';
import Insights from './insights';
import { UserContext } from '../../../../lib/context';

const STEPS = [
  {
    key: 'trigger',
    name: 'Trigger',
  },
  {
    key: 'connection',
    name: 'Connection',
  },
  {
    key: 'action',
    name: 'Action',
  },
];

const PERMITTED = [
  'derek@sherlockscore.com', 'jkwarteng@ext.copper.com', 'snyefene@ext.copper.com'
];

const PAID_CONNECTIONS = ['hubspot', 'webhook', 'intercom', 'segment'];

const Details = ({
  deleteAction,
  history,
  id,
  isEdit = false,
  saveAction,
  scoresStore,
  traitsStore,
  action,
  connections,
}) => {
  const user = useContext(UserContext);

  const renderTabs = () => {
    const TABS = [
      {
        key: 'action',
        name: 'Action',
        render: () => <DETAILS action={action} />,
      },

      window.location.pathname !== '/actions/new' && 
      {
        key: 'history',
        name: 'history',
        render: () => <Insights action={action} />,
      },
    ];
    return <Tabs tabs={TABS} />;
  };

  console.log('WINDOW', window)
  const [showDialog, setShowDialog] = React.useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = React.useState(false);
  const {
    limits: {
      actions: { count, limited } = {},
      premium_actions: { limited: premiumLimited } = {},
    } = { actions: {} },
  } = React.useContext(AccountContext);
  const { checkPermission } = useRole();

  const [hasEditPermission, hasDeletePermission, hasCreatePermission] =
    checkPermission(['alert:update', 'alert:delete', 'alert:create']);

  const isNewAction = id === 'new';
  if (isNewAction && !hasCreatePermission) {
    history.push('/actions');
  }
  if (isEdit && !hasEditPermission) {
    history.push(`/actions/${id}`);
  }

  const actionTitle = useInput(action ? action.alert.name : '');
  const notification = Notification.useNotification();

  const isLive = useBoolean(action && action.alert.live && !isNewAction);

  // Look for state which may be persisted after re-auth.
  const searchParams = qs.parse(window.location.search.slice(1));
  const hasPresetAction = !!searchParams.action;
  const presetAction = hasPresetAction
    ? JSON.parse(window.atob(searchParams.action))
    : { alert: {}, target: { detail: {} } };
  const steps = loadSteps(
    hasPresetAction ? presetAction : action,
    scoresStore,
    traitsStore
  );

  const getBodyTrack = () => ({
    'Action name': actionTitle.value,
    'Delivery type': steps.channel.value.key,
    'Action type': steps.trigger.value.key,
    Action: steps.action.value.key,
  });

  const trackSpecificSaved = (connection) => {
    const specificTitle = 'Action saved';
    const specificPayload = { Type: titleize(connection) };

    track(specificTitle, specificPayload);
  };

  const trackAnySaved = (connection) => {
    const title = `Action saved - ${titleize(connection)}`;
    const payload = connection === 'slack' ? getBodyTrack() : {};

    track(title, payload);
  };

  const stepProgress = {
    trigger: useBoolean(!isNewAction || !!presetAction.alert.filter_type),
    connection: useBoolean(
      !isNewAction || !!presetAction.target.connection_authorization_id
    ),
    action: useBoolean(!isNewAction || !!presetAction.target.detail.key),
  };

  const sidebarItems = STEPS.map((step) => ({
    ...step,
    done: stepProgress[step.key].value,
  }));

  const channelLimited =
    PAID_CONNECTIONS.includes(steps.channel.value.key) && premiumLimited;

  const anyStepIncomplete = some(stepProgress, (step) => !step.value);

  const saveDisabled =
    anyStepIncomplete || !actionTitle.value || channelLimited;

  let saveError;
  if (anyStepIncomplete) {
    saveError = 'Finish all steps';
  } else if (!actionTitle.value) {
    saveError = 'Give your action a name';
  }

  const trigger = steps.trigger.value;
  const save = (toggle) => {
    try {
      const actionToSave = {
        alert: {
          ...normalizeDefault({
            id: id,
            isNewAction,
            live: toggle ? !isLive.value : isLive.value,
            title: actionTitle.value,
          }),
          ...normalizeTrigger(steps.trigger.value),
          ...normalizeFrequency(steps.action.value),
          ...normalizeTraits({
            scope:
              trigger[trigger.key].scope.value ||
              trigger[trigger.key].scope ||
              action.alert.scope,
            traits: steps.traits.value,
          }),
          intercom_tag_ids: steps.action.value.intercom_tag_ids,
        },
        target: {
          ...normalizeConnection(
            steps.channel.value,
            steps.action.value.detail
          ),
        },
      };
      return saveAction(actionToSave, isNewAction || isNil(toggle))
        .then(genericNotification.success(notification))
        .then((res) => {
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
    if (limited && !isLive.value) {
      setShowUpgradeModal(true);
    } else {
      await save(true);
      isLive.setValue(!isLive.value);
    }
  };

  const MoreActionsButton = () => {
    const moreActions = [
      {
        id: 'act_1',
        label: <DeleteButton disabled={!hasDeletePermission} />,
        key: 'delete-action',
        onPress: () => hasDeletePermission && setShowDialog(true),
      },
    ];

    const MoreButton = () => (
      <Button key="more" variant="outline" icon={faChevronDown} text="More" />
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
    if (isNewAction) {
      return { text: 'Draft', type: 'inverted' };
    }
    return isLive.value
      ? { text: 'Live', type: 'active' }
      : { text: 'Paused', type: 'inactive' };
  };

  const SaveButton = () => {
    if (isEdit) {
      return (
        <Button
          key="save"
          children={isNewAction ? 'Save and exit' : 'Save changes'}
          variant="outline"
          disabled={saveDisabled}
          onClick={() => !saveDisabled && save()}
          tooltip={saveError}
        />
      );
    }
    const children = (
      <Button
        disabled={!hasEditPermission}
        key="edit"
        variant="outline"
        text="Edit action"
      />
    );

    return hasEditPermission ? (
      <Link to={`/actions/${id}/edit`} children={children} />
    ) : (
      <AccessWarning
        position="left"
        message="edit actions"
        children={children}
      />
    );
  };

  const confirmDeleteDialog = () => {
    deleteAction(id);
  };
  const scopes = get(connections, `${selectedConnection}.scopes`, []);
  const selectedConnection = get(steps, 'channel.value.key');
  const key = steps.trigger.value.key;
  const scopeObj = steps.trigger.value[key];
  const scope = scopeObj && scopeObj.scope.value;

  let stepFour = (
    <PreviewStatus
      stepNumber={4}
      scope={scope}
      SaveButton={SaveButton}
      isEdit={isEdit}
      isLive={isLive}
      isNewAction={isNewAction}
      onClickLiveButton={toggleLive}
      onSaveAction={save}
      premiumChannel={channelLimited}
      stepData={steps}
      title={actionTitle.value}
      stepProgress={stepProgress}
      action={action ? action.alert : {}}
    />
  );

  if (
    selectedConnection === 'hubspot' &&
    get(steps, 'action.value.detail.key') === 'timeline_event' &&
    !scopes.includes('timeline')
  ) {
    stepFour = (
      <Authenticate
        done={true}
        isEdit={true}
        stepNumber={4}
        connection="Hubspot"
        connectionKey={selectedConnection}
        requiredScope="timeline"
        actionToSave={{
          alert: {
            ...normalizeDefault({
              id: id,
              isNewAction,
              live: false,
              title: actionTitle.value,
            }),
            ...normalizeTrigger(steps.trigger.value),
            ...normalizeFrequency(steps.action.value),
            ...normalizeTraits({
              scope:
                trigger[trigger.key].scope.value ||
                trigger[trigger.key].scope ||
                action.alert.scope,
              traits: steps.traits.value,
            }),
          },
          target: {
            ...normalizeConnection(
              steps.channel.value,
              steps.action.value.detail
            ),
          },
        }}
      />
    );
  }

  const DETAILS = () => {
    return (
      <div className={styles.container}>
        <div className={styles.sidebar}>
          <Sidebar showHelp items={sidebarItems} />
          <div className="mt-4">
            <a
              className="font-bold text-sherlockBlue"
              href="https://support.sherlockscore.com/en/articles/4320315-sherlock-actions"
              target="_blank"
            >
              Questions about actions?
            </a>
          </div>
        </div>
        <div className={styles.steps}>
          <Trigger
            isEdit={isEdit}
            stepData={steps.trigger}
            stepProgress={stepProgress.trigger}
          />
          <Channel
            isEdit={isEdit}
            stepData={steps.channel}
            stepProgress={stepProgress.connection}
            premiumChannel={channelLimited}
            showPremium={premiumLimited}
            analyticsTrack={track}
          />
          {steps.trigger.value.key && (
            <>
              <Action
                isEdit={isEdit}
                scope={scope}
                selectedConnection={selectedConnection}
                stepData={steps.action}
                stepProgress={stepProgress.action}
                scopes={get(
                  action,
                  'target.connection_authorization_scopes',
                  []
                )}
              />
              {stepFour}
            </>
          )}
        </div>
      </div>
    );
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
          !isNewAction && <MoreActionsButton key="more-actions-button" />,
          !isNewAction && !isEdit && (
            <LiveButton
              disabled={!hasEditPermission}
              analyticsTrack={track}
              isLive={isLive.value}
              onClick={toggleLive}
            />
          ),
          <SaveButton key="save-button" />,
        ]}
        title={
          <PageTitle
            badges={[pageTitleBadge()]}
            editable
            placeholder="Name your action"
            {...actionTitle.valueBind}
          />
        }
      />
      <div className={styles.tabs}>{renderTabs()}</div>

      <PlanUpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title={`Your plan is limited to ${count} live actions`}
      />
    </>
  );
};

const ReturnButton = ({ id = null, isEdit, isNewAction }) => (
  <Link to={`/actions${isNewAction && id ? '/' + id : ''}`}>
    <Button key="return" text={isEdit ? 'Cancel' : 'Back'} variant="normal" />
  </Link>
);

const LiveButton = ({ disabled, isLive, onClick }) => {
  const props = {
    text: isLive ? 'Pause' : 'Set Live',
    variant: isLive ? 'outline' : 'second',
  };
  const children = (
    <Button
      disabled={disabled}
      icon={isLive ? faPauseCircle : faPlayCircle}
      key="live"
      onClick={!disabled && onClick}
      {...props}
    />
  );

  return disabled ? (
    <AccessWarning message="set actions live" children={children} />
  ) : (
    children
  );
};

const DeleteButton = ({ disabled = false }) =>
  disabled ? (
    <AccessWarning message="delete actions">
      <span className="text-gray-400">Delete</span>
    </AccessWarning>
  ) : (
    'Delete'
  );

const normalizeFrequency = ({ key = 'realtime' }) => {
  const _frequency = {
    frequency: key,
  };

  const schemaValidate = [
    {
      key: 'frequency',
      message: 'Please select a frequency',
    },
  ];

  if (
    key === 'create_task' ||
    key === 'url' ||
    key === 'timeline_event' ||
    key === 'intercom' ||
    key === 'create_trait' ||
    key === 'create_event'
  ) {
    _frequency.frequency = 'realtime';
  }

  return isValid(schemaValidate, _frequency);
};

const normalizeTrigger = (trigger) => {
  const baseSchemaValidate = [
    {
      key: 'score_id',
      message: 'Please select a score profile',
    },
    {
      key: 'filter_type',
      message: 'Please select a trigger',
    },
  ];

  const base = {
    score_id: trigger.scoreProfile.value,
    filter_type: trigger.key,
  };

  return {
    ...isValid(baseSchemaValidate, base),
    ...Triggers[trigger.key].mapToRequest(trigger),
  };
};

const normalizeConnection = (connection, action) => {
  var _connection = {
    connection_authorization_id: connection.connectionAuthorizationId,
    detail: {},
    name: connection.key,
  };

  if (connection.key === 'webhook') {
    _connection.detail = { ...action };
    return isValid([], _connection);
  }
  if (connection.key == 'segment') {
    _connection.detail = { ...action };
  }

  const schemaValidate = [
    {
      key: 'connection_authorization_id',
      message: 'Please select a connection',
    },
  ];

  if (connection.key === 'slack') {
    _connection.channel_id = _connection.detail.channel_id =
      connection.slackChannel.value;
    schemaValidate.push({
      key: 'channel_id',
      message: 'Please select a Slack channel',
    });
  }

  if (connection.key === 'hubspot') {
    _connection.detail = { ...action };
  }
  if (connection.key === 'intercom') {
    var new_connection = { ..._connection };
    new_connection.intercom_tag_ids = _connection.detail.intercom_tag_ids =
      connection.intercom_tag_ids;
    new_connection.connection_authorization_id =
      _connection.detail.connectionAuthorizationId;
    schemaValidate.push({
      key: 'intercom_tag_ids',
      message: 'Please select at least 1 Tag',
    });
    new_connection.detail = { ...action };
    _connection = new_connection;
    _connection.connection_authorization_id =
      _connection.detail.connection_authorization_id;
    _connection.intercom_tag_ids = _connection.detail.intercom_tag_ids;
  }
  return isValid(schemaValidate, _connection);
};

const normalizeTraits = ({ scope = 'user', traits }) => {
  scope = scope === 'account' ? 'group' : scope;

  const display_traits = traits.display[scope]
    ? map(traits.display[scope], 'value')
    : null;

  return {
    display_traits,
  };
};

const normalizeDefault = ({ id, isNewAction, live, title: name }) => {
  const _action = {
    live,
    name: name || 'Unnamed action',
  };

  if (!isNewAction) {
    _action.id = id;
  }

  const schemaValidate = [
    {
      key: 'name',
      message: 'Please name your action',
    },
  ];

  return isValid(schemaValidate, _action);
};


const stores = {
  scoresStore: 'scoresStore',
  traitsStore: 'traitsStore',
};

export default injectStores(stores)(Details);
