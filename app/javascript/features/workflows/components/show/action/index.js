import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import Task from './task';
import styles from './index.module.scss';
import { IconText } from 'components/new_table/cells';
import {
  Step,
  StepFlow,
  StepFlowSwitch
} from 'features/workflows/components/show/step';

export default ({ stepData, stepProgress, isEdit, selectedConnection }) => {
  const updateProgress = newFlow => {
    const newStepData = {
      ...stepData.value,
      key: newFlow
    };

    stepData.setValue(newStepData);
    stepProgress.setTrue();
  };

  const label = {
    realtime: 'Real-time',
    daily: 'Action',
    edit: 'Choose action',
    default: 'Action',
    create_task: 'Create task',
    add_event: 'Add event'
  };

  const icon = {
    realtime: (
      <FontAwesomeIcon style={{ color: styles.realtimeColor }} icon="bolt" />
    ),
    daily: (
      <FontAwesomeIcon
        style={{ color: styles.dailyColor }}
        icon="calendar-alt"
      />
    ),
    create_task: (
      <FontAwesomeIcon style={{ color: styles.realtimeColor }} icon="bolt" />
    ),
    add_event: (
      <FontAwesomeIcon style={{ color: styles.realtimeColor }} icon="bolt" />
    )
  };

  const preview = (
    <div>
      <IconText
        text={label[stepData.value.key]}
        icon={icon[stepData.value.key]}
      />
    </div>
  );

  return (
    <Step
      number={3}
      title={isEdit ? label.edit : label.default}
      description="What action should be triggered?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
      initialFlow={stepData.value.key}
      isEdit={isEdit}
      preview={preview}
    >
      {selectedConnection === 'slack' ? (
        <StepFlowSwitch>
          <StepFlow
            flow="realtime"
            title={label.realtime}
            description="Immediate individual alerts"
            icon={icon.realtime}
          />
          <StepFlow
            flow="daily"
            title="Daily summary"
            description="Rolled up into a summary"
            icon={icon.daily}
          />
        </StepFlowSwitch>
      ) : (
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
      )}
    </Step>
  );
};
