import React from 'react';
import { StepBox, StepBoxHeader } from 'features/actions/components/show/step';

const Step = ({ children, title, number, done, isEdit, preview }) => {
  return (
    <StepBox>
      <StepBoxHeader
        title={title}
        number={number}
        done={done}
        isEdit={isEdit}
        preview={preview}
      />
      {isEdit && children}
    </StepBox>
  );
};

export default Step;
