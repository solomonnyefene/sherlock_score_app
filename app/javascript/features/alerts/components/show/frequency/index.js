import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { Step, StepFlowSwitch, StepFlow } from 'features/alerts/components/show/step';
import styles from './index.scss';

export default ({ stepData, stepProgress }) => {
  const updateProgress = newFlow => {
    const newStepData = {
      ...stepData.value,
      key: newFlow,
    };

    stepData.setValue(newStepData);
    stepProgress.setTrue();
  };

  return (
    <Step
      number={3}
      title="Frequency"
      description="How often would you like to be alerted?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
    >
      <StepFlowSwitch>
        <StepFlow
          flow="realtime"
          title="Real-time"
          description="Immediate individual alerts"
          icon={
            <FontAwesomeIcon
              style={{ color: styles.realtimeColor }}
              icon="bolt"
            />
          }
        >
          Real-time
        </StepFlow>
        <StepFlow
          flow="daily"
          title="Daily summary"
          description="Rolled up into a summary"
          icon={
            <FontAwesomeIcon
              style={{ color: styles.dailyColor }}
              icon="calendar-alt"
            />
          }
        >
          Daily summary
        </StepFlow>
      </StepFlowSwitch>
    </Step>
  );
};
