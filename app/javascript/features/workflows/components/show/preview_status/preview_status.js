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
  isEdit,
  isLive,
  isNewAction,
  onClickLiveButton,
  onSaveAction,
  stepData,
  stepProgress,
  premiumChannel,
  action
}) => {
  const [isError, setIsError] = useState(false);

  const hasPreview =
    every(stepProgress, { value: true }) &&
    every(stepData, step => Boolean(step && step.value && step.value.key));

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
        action={action}
      />
    )
  };

  return (
    <StepBox>
      <StepBoxHeader title="Preview & Status" number={4} done={hasPreview} />
      <Section>
        <div className={styles.sections}>
          {console.log(
            '~: stepData.channel.value.key',
            stepData.channel.value.key
          )}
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
