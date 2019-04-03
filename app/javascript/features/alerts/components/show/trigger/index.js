import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';
import { observer } from 'mobx-react';

import { injectStores } from 'lib/stores';
import {
  Step,
  StepFlowSwitch,
  StepFlow,
  Section,
  SectionTitle,
  SectionContent,
} from 'features/alerts/components/show/step';
import styles from './index.scss';

const Trigger = ({ stepData, stepProgress, scoresStore }) => {
  const isFlowDone = () => {
    switch(stepData.value.key) {
      case 'score':
        return true;
      case 'new_users':
        return true;
      case 'activation':
        return true;
      case 'segment':
        return true;
      case 'custom':
        return true;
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
    
    if(isFlowDone() && newStepData.scoreProfile) {
      stepProgress.setTrue();
    }
  };

  const updateScoreProfile = newScoreProfile => {
    const newStepData = {
      ...stepData.value,
      key: 'segment', // TEMPORARY
      scoreProfile: newScoreProfile,
    };
    stepData.setValue(newStepData);

    if(isFlowDone()) {
      stepProgress.setTrue();
    }
  };

  const mappedScoreProfiles = scoresStore.scores.items.map(score => ({
    value: score.id,
    label: score.name,
  }));

  return (
    <Step
      number={2}
      title="Configure trigger"
      description="What would you like to be alerted about?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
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
          flow="score"
          title="Score changes"
          icon={
            <FontAwesomeIcon
              style={{color: styles.scoreColor, transform: 'rotate(-20deg)'}}
              icon="circle-notch"
            />
          }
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
        >
          Activation changes
        </StepFlow>
        <StepFlow
          flow="segment"
          title="Entering a segment"
          icon={
            <FontAwesomeIcon
              icon="door-open"
              style={{color: styles.segmentColor}}
            />
          }
        >
          Entering a segment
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

export default injectStores(stores)(observer(Trigger));
