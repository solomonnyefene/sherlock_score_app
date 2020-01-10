import React, { useState, useEffect } from 'react';
import every from 'lodash/every';

import {
  StepBox,
  StepBoxHeader,
  Section,
  SectionTitle
} from 'features/workflows/components/show/step';
import styles from './preview_status.module.scss';
import Status from './status';
import Slack from './slack';
import Hubspot from './hubspot';

const PreviewStatus = ({
  stepProgress,
  stepData,
  workflow,
  isLive,
  isNewWorkflow,
  SaveButton,
  onClickLiveButton,
  onSaveWorkflow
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
              stepData={stepData}
              workflow={workflow}
              showPreview={hasPreview}
              setIsError={setIsError}
              isError={isError}
            />
          ) : (
            <Hubspot
              stepData={stepData.frequency.value}
              setIsError={setIsError}
              showPreview={hasPreview}
              isError={isError}
            />
          )}
          {hasPreview && !isError && (
            <Status
              isNewWorkflow={isNewWorkflow}
              isLive={isLive}
              workflow={workflow}
              saveButton={SaveButton}
              onClickLiveButton={onClickLiveButton}
              onSaveWorkflow={onSaveWorkflow}
            />
          )}
        </div>
      </Section>
    </StepBox>
  );
};

export default PreviewStatus;
