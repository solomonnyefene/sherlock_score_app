import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';
import { getIcon } from '../../../util';
import triggerService from './trigger.service';
import { injectStores } from 'lib/stores';
import { IconText } from 'components/new_table/cells';
import {
  Step,
  StepFlowSwitch,
  StepFlow,
  Section,
  SectionTitle,
  SectionContent,
} from 'features/alerts/components/show/step';
import Segment from './segment';
import styles from './index.scss';

const Trigger = ({ stepData, stepProgress, scoresStore, isEdit }) => {
  const isFlowDone = (flow = stepData.value.key) => {
    switch(flow) {
      case 'score':
        return false;
      case 'new_users':
        return false;
      case 'activation':
        return false;
      case 'segment':
        return stepData.value.segment;
      case 'custom':
        return false;
      default:
        return false;
    }
  };

  const updateProgress = newFlow => {
    const newStepData = {
      ...stepData.value,
      key: newFlow,
    };
    stepData.setValue(newStepData);
    stepProgress.setValue(isFlowDone(newFlow) && newStepData.scoreProfile);
  };

  const updateScoreProfile = newScoreProfile => {
    const newStepData = {
      ...stepData.value,
      scoreProfile: newScoreProfile,
    };
    stepData.setValue(newStepData);

    if(isFlowDone()) {
      stepProgress.setTrue();
    }
  };

  const checkScoreProfile = () => {
    if(stepData.value.scoreProfile) {
      stepProgress.setTrue();
    }
  };

  const mappedScoreProfiles = scoresStore.scores.items.map(score => ({
    value: score.id,
    label: score.name,
  }));

  if (!isEdit) {
    triggerService[stepData.value.key](stepData, stepProgress)
  }

  const label = {
    segment: `Entering a segment`,
  }

  const preview = <div>
    <IconText
      text={label[stepData.value.key]}
      icon={<getIcon.Component type={stepData.value.key} />}
    />
  </div>

  return (
    <Step
      number={2}
      title="Configure trigger"
      description="What would you like to be alerted about?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
      initialFlow={stepData.value.key}
      isEdit={isEdit}
      preview={preview}
    >
      <Section>
        <SectionTitle>In which score profile?</SectionTitle>
        <SectionContent>
          <Select
            options={mappedScoreProfiles}
            onChange={updateScoreProfile}
            value={stepData.value.scoreProfile}
            className={styles.select}
          />
        </SectionContent>
      </Section>
      <StepFlowSwitch>
        <StepFlow
          flow="segment"
          title="Entering a segment"
          description="Users or accounts"
          icon={
            <FontAwesomeIcon
              icon="door-open"
              style={{color: styles.segmentColor}}
            />
          }
        >
          <Segment stepData={stepData} completeStep={() => checkScoreProfile()} />
        </StepFlow>
        <StepFlow
          flow="score"
          title="Score changes"
          icon={
            <FontAwesomeIcon
              style={{color: styles.scoreColor, transform: 'rotate(-20deg)'}}
              icon="circle-notch"
            />
          }
          comingSoon
        >
          Score
        </StepFlow>
        <StepFlow
          flow="new_users"
          title="New users"
          icon={
            <FontAwesomeIcon
              icon="user-plus"
              style={{color: styles.userColor}}
            />
          }
          comingSoon
        >
          New users
        </StepFlow>
        <StepFlow
          flow="activation"
          title="Activation changes"
          icon={
            <FontAwesomeIcon
              icon="check-circle"
              style={{color: styles.activationColor}}
            />
          }
          comingSoon
        >
          Activation changes
        </StepFlow>
        <StepFlow
          flow="custom"
          title="Custom alert"
          icon={
            <FontAwesomeIcon
              icon="cog"
              style={{color: styles.cogColor}}
            />
          }
          comingSoon
        >
          Custom alert
        </StepFlow>
      </StepFlowSwitch>
    </Step>
  );
};

const stores = {
  scoresStore: 'scoresStore',
};

export default injectStores(stores)(Trigger);
