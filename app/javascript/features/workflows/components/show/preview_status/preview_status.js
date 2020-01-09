import React, { useState } from 'react';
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
  const [isError, setIsError] = useState();

  const hasPreview =
    every(stepProgress, { value: true }) &&
    every(stepData, step => Boolean(step && step.value && step.value.key));

  return (
    <StepBox>
      <StepBoxHeader title="Preview & Status" number={4} done={hasPreview} />
      <Section>
        {!hasPreview || isError ? (
          <SectionTitle>
            Almost there! Finish configuring your workflow.
          </SectionTitle>
        ) : (
          <div className={styles.sections}>
            {stepData.channel.value.key === 'slack' ? (
              <Slack
                stepData={stepData}
                workflow={workflow}
                showPreview={hasPreview}
                setIsError={setIsError}
              />
            ) : (
              <div />
            )}
            <Status
              isNewWorkflow={isNewWorkflow}
              isLive={isLive}
              workflow={workflow}
              saveButton={SaveButton}
              onClickLiveButton={onClickLiveButton}
              onSaveWorkflow={onSaveWorkflow}
            />
          </div>
        )}
      </Section>
    </StepBox>
  );
};

export default PreviewStatus;
