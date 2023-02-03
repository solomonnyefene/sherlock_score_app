import React from 'react';
import { useBoolean, useInput } from 'react-hanger';
import map from 'lodash/map';
import isNil from 'lodash/isNil';
import Notification from 'components/notification';
import {
  faPlayCircle,
  faPauseCircle,
  faChevronDown,
} from 'start_up/FontAwesome';
import some from 'lodash/some';
import { injectStores } from 'lib/stores';
import Sidebar from 'features/alerts/components/show/sidebar';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Dropdown from 'components/menu_dropdown';
import Button from 'components/button_with_icon';
import Channel from 'features/alerts/components/show/channel';
import Trigger from 'features/alerts/components/show/trigger/trigger.view';
import * as Triggers from 'features/alerts/components/show/trigger/index';
import Frequency from 'features/alerts/components/show/frequency';
import styles from './details.module.scss';
import PreviewStatus from './preview_status/preview_status';
import genericNotification from 'util/generic_notification';
import isValid from 'lib/is_valid';
import loadSteps from './helpers/load_steps';
import { track } from 'util/track';
import { useRole } from '../../../../lib/hooks/useRole';
const STEPS = [
  {
    key: 'channel',
    name: 'Channel',
  },
  {
    key: 'trigger',
    name: 'Trigger',
  },
  {
    key: 'frequency',
    name: 'Frequency',
  },
];

const Details = ({
  id,
  alert = { scope: 'user' },
  scoresStore,
  saveAlert,
  deleteAlert,
  isEdit = false,
  history,
}) => {
  const notification = Notification.useNotification();
  const isNewAlert = id === 'new';
  const alertTitle = useInput(alert.name);

  const isLive = useBoolean(alert.live || isNewAlert);

  const steps = loadSteps(alert, scoresStore);

  const getBodyTrack = () => ({
    'Alert name': alertTitle.value,
    'Delivery type': steps.channel.value.key,
    'Alert type': steps.trigger.value.key,
    Frequency: steps.frequency.value.key,
  });

  const analyticsTrack = (name) => track(name, getBodyTrack());

  const stepProgress = {
    channel: useBoolean(!isNewAlert),
    trigger: useBoolean(!isNewAlert),
    frequency: useBoolean(!isNewAlert),
  };

  const { checkPermission } = useRole();
  const [
    hasEditPermission,
    hasDeletePermission,
    hasCreatePermission,
  ] = checkPermission(['alert:update', 'alert:delete', 'alert:create']);

  const sidebarItems = STEPS.map((step) => ({
    ...step,
    done: stepProgress[step.key].value,
  }));
  
  const anyStepIncomplete = some(stepProgress, (step) => !step.value);
  const saveDisabled = anyStepIncomplete || !alertTitle.value;

  let saveError;
  if (anyStepIncomplete) {
    saveError = 'Finish all steps';
  } else if (!alertTitle.value) {
    saveError = 'Give your alert a name';
  }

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

  const normalizeChannel = (channel) => {
    const _channel = {
      connection_authorization_id: channel.connectionAuthorizationId,
      slack_channel_id: channel.slackChannel.value,
      channel: channel.key,
    };

    const schemaValidate = [
      {
        key: 'channel',
        message: 'Please select a channel',
      },
      {
        key: 'slack_channel_id',
        message: 'Please select a Slack channel',
      },
    ];

    return isValid(schemaValidate, _channel);
  };

  const normalizeFrequency = (frequency) => {
    const _frequency = {
      frequency: frequency.key,
    };

    const schemaValidate = [
      {
        key: 'frequency',
        message: 'Please select a frequency',
      },
    ];

    return isValid(schemaValidate, _frequency);
  };

  const normalizeTraits = (trigger, traits) => {
    let scope = trigger[trigger.key].scope.value || alert.scope || 'user';
    scope = scope === 'account' ? 'group' : scope;

    const display_traits = traits.display[scope]
      ? map(traits.display[scope], 'value')
      : null;

    return {
      display_traits,
    };
  };

  const normalizeDefault = (toggleLive) => {
    const _alert = {
      name: alertTitle.value,
      live: toggleLive ? !isLive.value : isLive.value,
    };

    if (!isNewAlert) {
      _alert.id = id;
    }

    const schemaValidate = [
      {
        key: 'name',
        message: 'Please name your alert',
      },
    ];

    return isValid(schemaValidate, _alert);
  };

  const save = (toggleLive) => {
    try {
      const alertToSave = {
        ...normalizeDefault(toggleLive),
        ...normalizeChannel(steps.channel.value),
        ...normalizeTrigger(steps.trigger.value),
        ...normalizeFrequency(steps.frequency.value),
        ...normalizeTraits(steps.trigger.value, steps.traits.value),
      };

      return saveAlert(alertToSave, isNewAlert || isNil(toggleLive))
        .then(genericNotification.success(notification))
        .then((res) => {
          if (isNewAlert) {
            analyticsTrack('Alert saved');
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
    history.push(`/alerts/${id}/edit`);
  };

  const ReturnButton = () =>
    isEdit ? (
      <Button
        key="cancel"
        text="Cancel"
        variant="normal"
        onClick={() => history.push(isNewAlert ? `/alerts/` : `/alerts/${id}`)}
      />
    ) : (
      <Button
        key="back"
        variant="normal"
        text="Back"
        onClick={() => history.push('/alerts/')}
      />
    );

  const MoreActionsButton = () => {
    const moreActions = [
      {
        id: 'act_1',
        label: 'Delete',
        key: 'delete-action',
        onPress: () => deleteAlert(id),
      },
    ];

    const renderButton = () => (
      <Button key="more" variant="outline" icon={faChevronDown} text="More" />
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
        variant="second"
        icon={faPlayCircle}
        text="Set Live"
        onClick={() => {
          onClickLiveButton();
          analyticsTrack('Alert set live');
        }}
      />
    ) : (
      <Button
        key="pause"
        variant="outline"
        icon={faPauseCircle}
        text="Pause"
        onClick={() => {
          onClickLiveButton();
          analyticsTrack('Alert paused');
        }}
      />
    );

  const SaveButton = () =>
    hasEditPermission ? (
      isEdit ? (
        <Button
          key="save"
          children={isNewAlert ? 'Save and exit' : 'Save changes'}
          variant="primary"
          disabled={saveDisabled}
          onClick={() => save()}
          tooltip={saveError}
        />
      ) : (
        <Button
          key="edit"
          variant="outline"
          text="Edit alert"
          onClick={onClickEditButton}
        />
      )
    ) : null;

  const pageTitleBadge = () => {
    if (isNewAlert) {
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
          !isNewAlert && (hasCreatePermission || hasEditPermission) && (
            <MoreActionsButton key="more-actions-button" />
          ),
          !isNewAlert &&
            !isEdit &&
            (hasCreatePermission || hasEditPermission) && (
              <LiveButton key="live-button" />
            ),
          <SaveButton key="save-button" />,
        ]}
        title={
          <PageTitle
            placeholder="Name your alert"
            badges={[pageTitleBadge()]}
            editable
            {...alertTitle.valueBind}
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
            stepProgress={stepProgress.channel}
          />
          <Trigger
            isEdit={isEdit}
            stepData={steps.trigger}
            stepProgress={stepProgress.trigger}
          />
          <Frequency
            isEdit={isEdit}
            stepData={steps.frequency}
            stepProgress={stepProgress.frequency}
          />
          <PreviewStatus
            alert={alert}
            isEdit={isEdit}
            isLive={isLive}
            alertTitle={alertTitle}
            stepData={steps}
            SaveButton={SaveButton}
            stepProgress={stepProgress}
            analyticsTrack={analyticsTrack}
          />
        </div>
      </div>
    </>
  );
};

const stores = {
  scoresStore: 'scoresStore',
};

export default injectStores(stores)(Details);
