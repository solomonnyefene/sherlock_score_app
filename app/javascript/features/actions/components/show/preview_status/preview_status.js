import React, { useState } from 'react';
import every from 'lodash/every';

import Hubspot from './hubspot';
import Slack from './slack';
import Status from './status';
import styles from './preview_status.module.scss';
import Webhook from './webhook';
import Intercom from './intercom_preview';
import {
  Section,
  StepBox,
  StepBoxHeader,
} from 'features/actions/components/show/step';
import Segment from './segment';

const PreviewStatus = ({
  stepNumber,
  SaveButton,
  isEdit,
  isLive,
  isNewAction,
  onClickLiveButton,
  onSaveAction,
  stepData,
  stepProgress,
  premiumChannel,
  title,
  scope,
  action,
}) => {
  const [isError, setIsError] = useState(false);

  const hasPreview =
    every(stepProgress, { value: true }) &&
    every(stepData, (step) => Boolean(step && step.value && step.value.key));

  const renderPreview = {
    slack: (
      <Slack
        isEdit={isEdit}
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepData={stepData}
        action={action}
      />
    ),
    hubspot: (
      <Hubspot
        isEdit={isEdit}
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepData={stepData}
        action={action}
      />
    ),
    webhook: (
      <Webhook
        isEdit={isEdit}
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepData={stepData}
        action={action}
      />
    ),
    intercom: (
      <Intercom
        isEdit={isEdit}
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepProgress={stepProgress}
        stepData={stepData}
        action={action}
      />
    ),
    segment: (
      <Segment
        isEdit={isEdit}
        isError={isError}
        setIsError={setIsError}
        showPreview={hasPreview}
        stepData={stepData}
        scope={scope}
        title={title}
        action={action}
      />
    ),
  };

  return (
    <StepBox>
      <StepBoxHeader
        title="Preview & Status"
        number={stepNumber}
        done={hasPreview}
      />
      <Section>
        <div className={styles.sections}>
          {renderPreview[stepData.channel.value.key]}
          {hasPreview && !isError && (
            <Status
              isLive={isLive}
              isNewAction={isNewAction}
              onClickLiveButton={onClickLiveButton}
              onSaveAction={onSaveAction}
              premiumChannel={premiumChannel}
              saveButton={SaveButton}
              action={action}
            />
          )}
        </div>
      </Section>
    </StepBox>
  );
};

export default PreviewStatus;
