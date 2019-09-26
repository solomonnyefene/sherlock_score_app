import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconText } from 'components/new_table/cells';
import {
  Step,
  StepFlowSwitch,
  StepFlow
} from 'features/alerts/components/show/step';
import styles from './index.module.scss';

export default ({ stepData, stepProgress, isEdit }) => {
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
    daily: 'Frequency'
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
      title={label.realtime}
      description="How often would you like to be alerted?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
      initialFlow={stepData.value.key}
      isEdit={isEdit}
      preview={preview}
    >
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
    </Step>
  );
};
