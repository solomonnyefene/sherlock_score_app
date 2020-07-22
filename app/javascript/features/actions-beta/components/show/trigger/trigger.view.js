import React from 'react';
import Select from 'react-select';
import { inject } from 'mobx-react';

import * as Triggers from './';
import Activation from './activation';
import Custom from './custom';
import NewUsers from './new_user';
import Score from './score';
import Segment from './segment';
import { IconText } from 'components/new_table/cells';
import {
  Section,
  SectionContent,
  SectionTitle,
  Step,
  StepFlow,
  StepFlowSwitch
} from 'features/actions-beta/components/show/step';
import { LABEL_TRIGGER_TYPES } from 'features/actions-beta/constants';
import { css } from '../../../../../components/styling';
import { getIcon } from '../../../util';

const Trigger = ({ isEdit, scoresStore, stepData, stepProgress }) => {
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
    <>
      <IconText
        icon={<getIcon.Component type={stepData.value.key} />}
        text={LABEL_TRIGGER_TYPES[stepData.value.key]}
      />
    </>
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
      description="What should trigger the action?"
      done={stepProgress.value}
      initialFlow={stepData.value.key}
      isEdit={isEdit}
      number={1}
      onFlowChange={updateProgress}
      preview={preview}
      title="Configure trigger"
    >
      <Section>
        <SectionTitle>In which score profile?</SectionTitle>
        <SectionContent>
          <Select
            css={css`
              max-width: 500px;

              & > div > div > div:first-child {
                overflow: visible;
              }
            `}
            onChange={updateScoreProfile}
            options={mappedScoreProfiles}
            value={stepData.value.scoreProfile}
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

export default inject('scoresStore')(Trigger);
