import React from "react";
import Select from "react-select";
import { getIcon } from "../../../util";
import triggerService from "./trigger.service";
import { injectStores } from "lib/stores";
import { IconText } from "components/new_table/cells";
import {
  Step,
  StepFlowSwitch,
  StepFlow,
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import Segment from "./segment";
import * as Triggers from './';
import Custom from './custom';
import Score from './score';
import NewUsers from './new_users';
import styles from "./trigger.view.scss";

const Trigger = ({ stepData, stepProgress, scoresStore, isEdit }) => {
  const isFlowDone = (flow = stepData.value.key) => {
    return Triggers[flow] &&
      Triggers[flow].isDone &&
      Triggers[flow].isDone(stepData.value);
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

  const handleStepCompleted = (forceFalse) => {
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

  if (!isEdit) {
    // triggerService[stepData.value.key](stepData, stepProgress);
  }

  const label = {
    segment: 'Entering a segment',
    custom: 'Custom alert',
    score: 'Score changes',
  };

  const preview = (
    <div>
      <IconText
        text={label[stepData.value.key]}
        icon={<getIcon.Component type={stepData.value.key} />}
      />
    </div>
  );

  const stepFlowSwitch = [
    {
      flow: "segment",
      title: "Entering a segment",
      description: "Users or accounts",
      icon: <getIcon.Component type="segment" size="lg" />,
      children: (
        <Segment stepData={stepData} completeStep={handleStepCompleted} />
      )
    },
    {
      flow: "custom",
      title: "Custom alert",
      description: "Users or accounts",
      icon: <getIcon.Component type="custom" size="lg" />,
      children: <Custom stepData={stepData} completeStep={handleStepCompleted} />,
    },
    {
      flow: "score",
      title: "Score changes",
      description: "Users or accounts",
      icon: <getIcon.Component type="score" size="lg" />,
      children: <Score stepData={stepData} completeStep={handleStepCompleted} />,
    },
    {
      flow: "new_users",
      title: "New users",
      description: "Users or accounts",
      icon: <getIcon.Component type="new_users" size="lg" />,
      children: <NewUsers stepData={stepData} completeStep={handleStepCompleted} />,
    },
    {
      flow: "activation",
      title: "Activation changes",
      description: "Users or accounts",
      icon: <getIcon.Component type="activation" size="lg" />,
      children: "Activation changes",
      comingSoon: true
    },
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
  scoresStore: "scoresStore"
};

export default injectStores(stores)(Trigger);
