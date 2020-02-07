import React, { useState } from 'react';
import every from 'lodash/every';

import Hubspot from './hubspot';
import Slack from './slack';
import Status from './status';
import styles from './preview_status.module.scss';
import Webhook from './webhook';
import {
  Section,
  StepBox,
  StepBoxHeader
} from 'features/workflows/components/show/step';

const PreviewStatus = ({
  SaveButton,
  analyticsTrack,
  isEdit,
  isLive,
  isNewWorkflow,
  onClickLiveButton,
  onSaveWorkflow,
  stepData,
  stepProgress,
  premiumChannel,
  workflow
}) => {
  const [isError, setIsError] = useState(false);

  const hasPreview =
    every(stepProgress, { value: true }) &&
    every(stepData, step => Boolean(step && step.value && step.value.key));

  const renderPreview = {
    slack: (
      <Slack
        analyticsTrack={analyticsTrack}
        isEdit={isEdit}
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepData={stepData}
        workflow={workflow}
      />
    ),
    hubspot: (
      <Hubspot
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepData={stepData}
      />
    ),
    webhook: (
      <Webhook
        isEdit={isEdit}
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepData={stepData}
        workflow={workflow}
      />
    )
  };

  return (
    <StepBox>
      <StepBoxHeader title="Preview & Status" number={4} done={hasPreview} />
      <Section>
        <div className={styles.sections}>
          {renderPreview[stepData.channel.value.key]}
          {hasPreview && !isError && (
            <Status
              isLive={isLive}
              isNewWorkflow={isNewWorkflow}
              onClickLiveButton={onClickLiveButton}
              onSaveWorkflow={onSaveWorkflow}
              premiumChannel={premiumChannel}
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
