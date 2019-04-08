import React, { useEffect } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { useStateful, useBoolean, useInput } from 'react-hanger';
import some from 'lodash/some';

import { injectStores } from 'lib/stores';
import Sidebar from 'features/alerts/components/show/sidebar'
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import Channel from 'features/alerts/components/show/channel';
import Trigger from 'features/alerts/components/show/trigger';
import Frequency from 'features/alerts/components/show/frequency';

import styles from './details.scss';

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

const Details = ({ id, alert = {}, scoresStore, saveAlert }) => {
  const alertTitle = useInput(alert.name);
  const newAlert = id === 'new';

  const initialScoreProfile = scoresStore.scores.items.find(
    ({id}) => id === alert.score_id
  ) || {};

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
    channel: useBoolean(!newAlert),
    trigger: useBoolean(!newAlert),
    frequency: useBoolean(!newAlert),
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

  const save = () => {
    const trigger = steps.trigger.value;
    const channel = steps.channel.value;
    const frequency = steps.frequency.value;

    const obj = {
      score_id: trigger.scoreProfile.value,
      name: alertTitle.value,
      live: true,
      type: trigger.key,
      channel: channel.key,
      frequency: frequency.key,
      scope: trigger.segment.scope,
      //filter_definition,
      segment_id: trigger.segment.value,
      //activation_id,
      connection_authorization_id: channel.connectionAuthorizationId,
      slack_channel_id: channel.slackChannel.value,
    };

    if(!newAlert) {
      obj.id = id;
    }

    saveAlert(obj);
  };

  return (
    <div className={styles.container}>
      <div>
        <PageHeader
          title={
            <PageTitle
              placeholder="Name your alert"
              badges={[{text: 'Draft', type: 'inverted'}]}
              editable
              {...alertTitle.bind}
            />
          }
          actions={[
            <Button
              key="save"
              children="Save and exit"
              className={styles.saveButton}
              disabled={saveDisabled}
              onClick={() => save()}
              tooltip={saveError}
            />
          ]}
        />
      </div>
      <div className={styles.content}>
        <div className={styles.sidebar}>
          <Sidebar items={sidebarItems} />
        </div>
        <div className={styles.steps}>
          <Channel
            stepData={steps.channel}
            stepProgress={stepProgress.channel}
          />
          <Trigger
            stepData={steps.trigger}
            stepProgress={stepProgress.trigger}
          />
          <Frequency
            stepData={steps.frequency}
            stepProgress={stepProgress.frequency}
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
