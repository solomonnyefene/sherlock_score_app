import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import Task from './task';
import Request from './postRequest';
import styles from './index.module.scss';
import { IconText } from 'components/new_table/cells';
import {
  Step,
  StepFlow,
  StepFlowSwitch
} from 'features/workflows/components/show/step';

export default ({ isEdit, selectedConnection, stepData, stepProgress }) => {
  const updateProgress = newFlow => {
    const newStepData = {
      ...stepData.value,
      key: newFlow,
      detail: {
        ...stepData.detail,
        key: newFlow
      }
    };

    stepData.setValue(newStepData);
    stepProgress.setTrue();
  };

  const label = {
    add_event: 'Add Event',
    create_task: 'Create Task',
    daily: 'Action',
    default: 'Action',
    edit: 'Choose action',
    realtime: 'Real-time'
  };

  const preview = (
    <>
      <IconText
        text={label[stepData.value.detail.key]}
        icon={icon(stepData.value.detail.key)}
      />
    </>
  );

  const stepFlows = {
    slack: (
      <StepFlowSwitch>
        <StepFlow
          flow="realtime"
          title={label.realtime}
          description="Immediate individual alerts"
          icon={icon('realtime')}
        />
        <StepFlow
          flow="daily"
          title="Daily summary"
          description="Rolled up into a summary"
          icon={icon('daily')}
        />
      </StepFlowSwitch>
    ),
    hubspot: (
      <StepFlowSwitch>
        <StepFlow
          flow="create_task"
          title="Create task"
          description="Create a task for owner of the contact or company"
        >
          <Task stepData={stepData} />
        </StepFlow>
        <StepFlow
          flow="add_event"
          title="Add event"
          description="Add an event to the timeline of a contact or company"
          comingSoon
        />
      </StepFlowSwitch>
    ),
    webhook: <Request stepData={stepData} stepProgress={stepProgress} />
  };

  return (
    <Step
      number={3}
      title={isEdit ? label.edit : label.default}
      description={
        selectedConnection !== 'webhook' && 'What action should be triggered?'
      }
      onFlowChange={updateProgress}
      done={stepProgress.value}
      initialFlow={stepData.value.detail.key}
      isEdit={isEdit}
      number={3}
      onFlowChange={updateProgress}
      preview={preview}
      title={isEdit ? label.edit : label.default}
    >
      {stepFlows[selectedConnection]}
    </Step>
  );
};

const icon = task => {
  if (task === 'daily') {
    return (
      <FontAwesomeIcon
        style={{ color: styles.dailyColor }}
        icon="calendar-alt"
      />
    );
  }
  return (
    <FontAwesomeIcon style={{ color: styles.realtimeColor }} icon="bolt" />
  );
};
