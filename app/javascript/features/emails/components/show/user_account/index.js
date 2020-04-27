import capitalize from 'lodash/capitalize';
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import {
  Step,
  StepFlowSwitch,
  StepFlow
} from 'features/actions/components/show/step';

const UserAccount = ({ isEdit, onUpdate, value }) => (
  <Step
    description="Would you like to trigger emails based on account or user actions?"
    done={value}
    initialFlow={value}
    isEdit={isEdit}
    number={1}
    onFlowChange={onUpdate}
    preview={capitalize(value)}
    title="Account or User"
  >
    <StepFlowSwitch>
      <StepFlow
        flow="account"
        icon={<FontAwesomeIcon icon="building" />}
        title="Account"
      />
      <StepFlow
        flow="user"
        icon={<FontAwesomeIcon icon="user" />}
        title="User"
      />
    </StepFlowSwitch>
  </Step>
);

export default UserAccount;
