import React, { useState } from 'react';
import every from 'lodash/every';

import Hubspot from './hubspot';
import Slack from './slack';
import Status from './status';
import styles from './preview_status.module.scss';
import {
  Section,
  StepBox,
  StepBoxHeader
} from 'features/workflows/components/show/step';

const PreviewStatus = ({
  SaveButton,
  isLive,
  isNewWorkflow,
  onClickLiveButton,
  onSaveWorkflow,
  stepData,
  stepProgress,
  workflow
}) => {
  const [isError, setIsError] = useState(false);

  const hasPreview =
    every(stepProgress, { value: true }) &&
    every(stepData, step => Boolean(step && step.value && step.value.key));

  return (
    <StepBox>
      <StepBoxHeader title="Preview & Status" number={4} done={hasPreview} />
      <Section>
        <div className={styles.sections}>
          {stepData.channel.value.key === 'slack' ? (
            <Slack
              isError={isError}
              setIsError={setIsError}
              showPreview={hasPreview}
              stepData={stepData}
              workflow={workflow}
            />
          ) : (
            <Hubspot
              isError={isError}
              setIsError={setIsError}
              showPreview={hasPreview}
              stepData={stepData.action.value.detail}
            />
          )}
          {hasPreview && !isError && (
            <Status
              isLive={isLive}
              isNewWorkflow={isNewWorkflow}
              onClickLiveButton={onClickLiveButton}
              onSaveWorkflow={onSaveWorkflow}
              saveButton={SaveButton}
              workflow={workflow}
            />
          )}
        </div>
      </Section>
    </StepBox>
  );
};

export default PreviewStatus;
