import React from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { useStateful, useBoolean } from 'react-hanger';

import Sidebar from 'features/alerts/components/show/sidebar'
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button';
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

export default () => {
  const steps = {
    channel: useStateful({}),
    trigger: useStateful({}),
    frequency: useStateful({}),
  };

  const stepProgress = {
    channel: useBoolean(false),
    trigger: useBoolean(false),
    frequency: useBoolean(false),
  };

  const sidebarItems = STEPS.map(step => (
    { ...step, done: stepProgress[step.key].value }
  ));

  return (
    <div className={styles.container}>
      <div>
        <PageHeader
          title={
            <PageTitle
              placeholder="Name your alert"
              badges={[{text: 'Draft', type: 'inverted'}]}
              editable
            />
          }
          actions={[
            <Button
              key="save"
              children="Save and exit"
              className={styles.saveButton}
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
            stepData={steps.trigger}
            stepProgress={stepProgress.frequency}
          />
        </div>
      </div>
    </div>
  );
};
