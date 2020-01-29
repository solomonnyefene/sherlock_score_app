import React from 'react';
import Select from 'react-select';
import * as Triggers from './';
import Activation from './activation';
import Custom from './custom';
import NewUsers from './new_user';
import Score from './score';
import Segment from './segment';
import styles from './trigger.view.module.scss';
import { IconText } from 'components/new_table/cells';
import { LABEL_TRIGGER_TYPES } from 'features/workflows/constants';
import {
  Step,
  StepFlowSwitch,
  StepFlow,
  Section,
  SectionTitle,
  SectionContent
} from 'features/workflows/components/show/step';
import { getIcon } from '../../../util';
import { injectStores } from 'lib/stores';

const Trigger = ({ stepData, stepProgress, scoresStore, isEdit }) => {
  const isFlowDone = (flow = stepData.value.key) => {
    return (
      Triggers[flow] &&
      Triggers[flow].isDone &&
      Triggers[flow].isDone(stepData.value)
    );
  };

  const updateProgress = newFlow => {
    const newStepData = {
      ...stepData.value,
      key: newFlow
    };
    stepData.setValue(newStepData);
    stepProgress.setValue(isFlowDone(newFlow) && !!newStepData.scoreProfile);
  };

  const updateScoreProfile = newScoreProfile => {
    const newStepData = {
      ...stepData.value,
      scoreProfile: newScoreProfile
    };
    stepData.setValue(newStepData);

    if (isFlowDone()) {
      stepProgress.setTrue();
    }
  };

  const handleStepCompleted = forceFalse => {
    if (forceFalse) {
      stepProgress.setFalse();
      return;
    }

    if (stepData.value.scoreProfile) {
      stepProgress.setTrue();
    }
  };

  const mappedScoreProfiles = scoresStore.scores.items.map(score => ({
    value: score.id,
    label: score.name
  }));

  const preview = (
    <div>
      <IconText
        text={LABEL_TRIGGER_TYPES[stepData.value.key]}
        icon={<getIcon.Component type={stepData.value.key} />}
      />
    </div>
  );

  const stepFlowSwitch = [
    {
      flow: 'score',
      title: 'Score changes',
      icon: <getIcon.Component type="score" size="lg" />,
      children: <Score stepData={stepData} />
    },
    {
      flow: 'new_user',
      title: 'New users',
      icon: <getIcon.Component type="new_user" size="lg" />,
      children: <NewUsers stepData={stepData} />
    },
    {
      flow: 'activation_rate',
      title: 'Activation changes',
      icon: <getIcon.Component type="activation_rate" size="lg" />,
      children: (
        <Activation stepData={stepData} completeStep={handleStepCompleted} />
      )
    },
    {
      flow: 'segment',
      title: 'Entering a segment',
      icon: <getIcon.Component type="segment" size="lg" />,
      children: (
        <Segment stepData={stepData} completeStep={handleStepCompleted} />
      )
    },
    {
      flow: 'custom',
      title: 'Custom alert',
      icon: <getIcon.Component type="custom" size="lg" />,
      children: (
        <Custom stepData={stepData} completeStep={handleStepCompleted} />
      )
    }
  ];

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
        {stepFlowSwitch.map((props, index) => (
          <StepFlow {...props} key={index} />
        ))}
      </StepFlowSwitch>
    </Step>
  );
};

const stores = {
  scoresStore: 'scoresStore'
};

export default injectStores(stores)(Trigger);
