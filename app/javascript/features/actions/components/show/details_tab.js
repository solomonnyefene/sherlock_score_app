import React from 'react';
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

const PAID_CONNECTIONS = ['hubspot', 'webhook', 'intercom', 'segment'];

const DetailsTab = ({
  deleteAction,
  history,
  id,
  save,
  isEdit = false,
  saveAction,
  scoresStore,
  traitsStore,
  action,
  steps,
  actionTitle,
  connections,
  stepProgress
}) => {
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

  const notification = Notification.useNotification();

  const isLive = useBoolean(action && action.alert.live && !isNewAction);

  // Look for state which may be persisted after re-auth.
  const searchParams = qs.parse(window.location.search.slice(1));
  const hasPresetAction = !!searchParams.action;
  const presetAction = hasPresetAction
    ? JSON.parse(window.atob(searchParams.action))
    : { alert: {}, target: { detail: {} } };
  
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
 
  const toggleLive = async () => {
    if (limited && !isLive.value) {
      setShowUpgradeModal(true);
    } else {
      await save(true);
      isLive.setValue(!isLive.value);
    }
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

  return (
    <>
      <Dialog
        message="Are you sure you want to delete action?"
        onConfirm={confirmDeleteDialog}
        onClose={() => setShowDialog(false)}
        opened={showDialog}
        title="Confirm"
      />
     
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

export default injectStores(stores)(DetailsTab);
