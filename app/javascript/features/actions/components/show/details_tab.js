import React from 'react';
import isNil from 'lodash/isNil';
import map from 'lodash/map';
import some from 'lodash/some';
import get from 'lodash/get';
import Action from 'features/actions/components/show/action';
import Channel from 'features/actions/components/show/channel';
import PreviewStatus from './preview_status/preview_status';
import Sidebar from '../../../../components/sidebar';
import Trigger from 'features/actions/components/show/trigger/trigger.view';
import styles from './details.module.scss';
import { AccountContext } from '../../../../lib/context';
import { injectStores } from 'lib/stores';
import { titleize } from 'util/format';
import { track } from 'util/track';
import { useRole } from 'lib/hooks/useRole';
import Authenticate from './Authenticate';
import qs from 'qs';

const PAID_CONNECTIONS = ['hubspot', 'webhook', 'intercom', 'segment'];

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

const DetailsTab = ({
  id,
  save,
  isEdit,
  action,
  steps,
  isLive,
  trigger,
  isNewAction,
  normalizeConnection,
  normalizeDefault,
  normalizeTrigger,
  normalizeTraits,
  normalizeFrequency,
  actionTitle,
  connections,
  SaveButton,
  stepProgress
}) => {
  const {
    limits: {
      actions: { count, limited } = {},
      premium_actions: { limited: premiumLimited } = {},
    } = { actions: {} },
  } = React.useContext(AccountContext);
  const { checkPermission } = useRole();

  const [hasEditPermission, hasDeletePermission, hasCreatePermission] =
    checkPermission(['alert:update', 'alert:delete', 'alert:create']);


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

  const sidebarItems = STEPS.map((step) => ({
    ...step,
    done: stepProgress[step.key].value,
  }));

  const channelLimited =
    PAID_CONNECTIONS.includes(steps.channel.value.key) && premiumLimited;

  const toggleLive = async () => {
    if (limited && !isLive.value) {
      setShowUpgradeModal(true);
    } else {
      await save(true);
      isLive.setValue(!isLive.value);
    }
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
    get(steps, `action.value.details.key`) === 'timeline_event' &&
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
          target: normalizeConnection
        }}
      />
    );
  }

  return (
    <>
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
    </>
  );
};


const stores = {
  scoresStore: 'scoresStore',
  traitsStore: 'traitsStore',
};

export default injectStores(stores)(DetailsTab);
