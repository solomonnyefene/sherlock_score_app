import React, { useState } from 'react';
import { useStateful, useBoolean, useInput } from 'react-hanger';
import isNil from 'lodash/isNil';
import Notification from 'components/notification'
import { faPlayCircle, faPauseCircle, faChevronDown } from 'start_up/FontAwesome';
import some from 'lodash/some';
import { injectStores } from 'lib/stores';
import Sidebar from 'features/alerts/components/show/sidebar'
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Dropdown from 'components/menu_dropdown';
import Button from 'components/button_with_icon';
import Channel from 'features/alerts/components/show/channel';
import Trigger from 'features/alerts/components/show/trigger';
import Frequency from 'features/alerts/components/show/frequency';
import styles from './details.scss';
import PreviewStatus from './preview-status/preview-status';
import genericNotification from 'util/genericNotification';
import isValid from 'lib/isValid';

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

const Details = ({ id, alert = {}, scoresStore, saveAlert, deleteAlert, isEdit = false, history }) => {
  const notification = Notification.useNotification();
  const isNewAlert = id === 'new';
  const alertTitle = useInput(alert.name);

  const initialScoreProfile = scoresStore.scores.items.find(
    ({id}) => id === alert.score_id
  ) || {};

  const isLive = useBoolean(alert.live || isNewAlert);

  const steps = {
    channel: useStateful({
      key: alert.channel,
      slackChannel: {
        value: alert.slack_channel_id,
      },
    }),
    trigger: useStateful({
      key: alert.type,
      segment: {
        value: alert.segment_id,
      },
      scoreProfile: {
        value: alert.score_id,
        label: initialScoreProfile.name,
      },
    }),
    frequency: useStateful({
      key: alert.frequency,
    }),
  };

  const stepProgress = {
    channel: useBoolean(!isNewAlert),
    trigger: useBoolean(!isNewAlert),
    frequency: useBoolean(!isNewAlert),
  };

  const sidebarItems = STEPS.map(step => (
    { ...step, done: stepProgress[step.key].value }
  ));

  const anyStepIncomplete = some(stepProgress, step => !step.value);
  const saveDisabled = anyStepIncomplete || !alertTitle.value;
  
  let saveError;
  if(anyStepIncomplete) {
    saveError = 'Finish all steps';
  } else if (!alertTitle.value) {
    saveError = 'Give your alert a name';
  }

  const normalizeTriggerSegment = (trigger, base) => {
    const _segment = {
      ...base,
      scope: trigger.segment.scope,
      score_id: trigger.scoreProfile.value,
      segment_id: trigger.segment.value
    };

    const schemaValidate = [
      {
        key: "score_id",
        message: "Please select a score profile"
      },
      {
        key: "segment_id",
        message: "Please select a segment"
      },
    ];

    return isValid(schemaValidate, _segment);
  }

  const normalizeTriggerCustom = (trigger, base) => {
    const _custom = {
      ...base,
      scope: trigger.scopeTypes.value,
      custom_filter: trigger.filterDefinition.value
    };

    const customSchemaValidate = [
      {
        key: "scope",
        message: "Please select a scope type"
      },
      {
        key: "custom_filter",
        message: "Please select a filter definition"
      }
    ];

    return isValid(customSchemaValidate, _custom);
  };


  const normalizeTrigger = trigger => {
    const baseSchemaValidate = [
      {
        key: "type",
        message: "Please select a trigger"
      }
    ];

    const base = {
      score_id: trigger.scoreProfile.value,
      type: trigger.key
    };

    const _base = isValid(baseSchemaValidate, base);

    if (trigger.key === "segment") {
      return normalizeTriggerSegment(trigger, _base);
    }

    if (trigger.key === "custom") {
      return normalizeTriggerCustom(trigger, _base);
    }

    // TODO: Add others triggers
  };

  const normalizeChannel = channel => {
    const _channel = {
      connection_authorization_id: channel.connectionAuthorizationId,
      slack_channel_id: channel.slackChannel.value,
      channel: channel.key
    };

    const schemaValidate = [
      {
        key: "channel",
        message: "Please select a channel"
      },
      {
        key: "slack_channel_id",
        message: "Please select a Slack channel"
      },
    ]

    return isValid(schemaValidate, _channel);
  };

  const normalizeFrequency = frequency => {
    const _frequency = {
      frequency: frequency.key,
    }

    const schemaValidate = [
      {
        key: "frequency",
        message: "Please select a frequency"
      }
    ];

    return isValid(schemaValidate, _frequency);
  }

  const normalizeDefault = () => {
    const _alert = {
      id: isNewAlert ? undefined : id,
      name: alertTitle.value,
      live: isNewAlert || (isNil(toggleLive) ? alert.live : toggleLive)
      //activation_id
    }

    const schemaValidate = [
      {
        key: "name",
        message: "Please name your alert"
      },
    ];

    return isValid(schemaValidate, _alert)
  }

  const save = toggleLive => {
    try {
      const alertToSave = {
        ...normalizeDefault(),
        ...normalizeChannel(steps.channel.value),
        ...normalizeTrigger(steps.trigger.value),
        ...normalizeFrequency(steps.frequency.value),
      };

      return saveAlert(alertToSave, isNewAlert || isNil(toggleLive))
        .then(genericNotification.success(notification))
        .catch(genericNotification.error(notification));
    } catch (error) {
      notification.error(error.message)
    }
  };

  const onClickLiveButton = async () => {
    await save(!isLive.value);

    isLive.setValue(!isLive.value);
  }

  const onClickEditButton = () => {
    history.push(`/alerts/${id}/edit`)
  };

  const ReturnButton = () => isEdit ?
    <Button
      key="cancel"
      text="Cancel"
      varienty="normal"
      onClick={() => history.push(isNewAlert ? `/alerts/` : `/alerts/${id}`)}
    /> : <Button
      key="back"
      varienty="normal"
      text="Back"
      onClick={() => history.push('/alerts/')}
    />;

  const MoreActionsButton = () => {
    const moreActions = [{
      id: 'act_1',
      label: 'Delete',
      key: 'delete-action',
      onPress: () => deleteAlert(id),
    }];

    const renderButton = () => (
      <Button
        key="more"
        varienty="outline"
        icon={faChevronDown}
        text="More"
      />
    );

    return (
      <Dropdown
        openLeft
        key='dropdown'
        leftOffset='-120px'
        options={moreActions}
        buttonComponent={renderButton()}
      />
    );
  };

  const LiveButton = () => !isLive.value ?
    <Button
      key="live"
      varienty="second"
      icon={faPlayCircle}
      text="Set Live"
      onClick={onClickLiveButton}
    /> : <Button
      key="pause"
      varienty="outline"
      icon={faPauseCircle}
      text="Pause"
      onClick={onClickLiveButton}
    />;

  const SaveButton = () =>
    isEdit ? (
      <Button
        key="save"
        children={isNewAlert ? "Save and exit" : "Save changes"}
        varienty="primary"
        disabled={saveDisabled}
        onClick={() => save()}
        tooltip={saveError}
      />
    ) : (
      <Button
        key="edit"
        varienty="outline"
        text="Edit alert"
        onClick={onClickEditButton}
      />
    );


  const pageTitleBadge = () => {
    if(isNewAlert) {
      return { text: 'Draft', type: 'inverted'}
    }
    return isLive.value ? { text: 'Live', type: 'active' } : { text: 'Paused', type: 'inactive' }
  };
  
  return (
    <div className={styles.container}>
      <div>
        <PageHeader
          title={
            <PageTitle
              placeholder="Name your alert"
              badges={[pageTitleBadge()]}
              editable
              {...alertTitle.bind}
            />
          }
          actions={[
            <ReturnButton key="return-button" />,
            !isNewAlert && <MoreActionsButton key="more-actions-button" />,
            !isNewAlert && !isEdit && <LiveButton key="live-button" />,
            <SaveButton key="save-button" />,
          ]}
        />
      </div>
      <div className={styles.content}>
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
            onSave={save}
            stepData={steps}
            stepProgress={stepProgress}
          />
        </div>
      </div>
    </div>
  );
};

const stores = {
  scoresStore: 'scoresStore',
};

export default injectStores(stores)(Details);
