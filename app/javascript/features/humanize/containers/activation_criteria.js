import React from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { FREQUENCIES } from 'features/filters/constants/index';
import HumanizeAccountCriteriaOperand from 'features/humanize/components/activation_criteria';

const HumanizeAccountCriteriaContainer = ({ value }) => (
  <HumanizeAccountCriteriaOperand
    criteria={value.criteria}
    frequencyOccurrence={value.frequencyOccurrence}
    frequencies={FREQUENCIES}
    frequencyValue={value.frequencyValue}
    period={value.period}
  />
);

HumanizeAccountCriteriaContainer.propTypes = {
  value: MobxTypes.observableObject.isRequired
};

export default observer(HumanizeAccountCriteriaContainer);
