import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { injectStores } from 'lib/stores';
import {
  Step,
  StepFlowSwitch,
  StepFlow
} from 'features/alerts/components/show/step';

const UserAccount = ({ scoresStore, stepData, stepProgress, isEdit }) => {
  const updateProgress = newFlow => {
    switch (newFlow) {
      case 'account':
        stepProgress.setValue(true);
        break;
      case 'user':
        stepProgress.setValue(true);
    }
  };

  return (
    <Step
      number={1}
      title="User or account"
      description="Would you like to trigger emails based accounts or user actions?"
      onFlowChange={updateProgress}
      done={stepProgress.value}
      isEdit={isEdit}
      // initialFlow={stepData.value.key}
      // preview={preview}
    >
      <StepFlowSwitch>
        <StepFlow
          flow="account"
          title="Account"
          icon={<FontAwesomeIcon icon="building" />}
        />
        <StepFlow
          flow="user"
          title="User"
          icon={<FontAwesomeIcon icon="user" />}
        />
      </StepFlowSwitch>
    </Step>
  );
};

const stores = {
  scoresStore: 'scoresStore'
};

export default injectStores(stores)(UserAccount);
