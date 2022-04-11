import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import HumanizeEventOperand from 'features/humanize/containers/event_operand';
import HumanizeTraitOperand from 'features/humanize/containers/trait_operand';
import HumanizeScoreOperand from 'features/humanize/containers/score_operand';
import HumanizeTrendOperand from 'features/humanize/containers/trend_operand';
import HumanizeGroupTraitOperand from 'features/humanize/containers/group_trait_operand';
import HumanizeSignedUpAtOperand from 'features/humanize/components/signed_up_at_operand';
import HumanizeLastActiveOperand from 'features/humanize/components/last_active_operand';
import HumanizeCountOperand from 'features/humanize/containers/count_operand';
import HumanizeActivationRateOperand from 'features/humanize/containers/activation_rate_operand';
import HumanizeActivationCriteria from 'features/humanize/components/activation_criteria';
import HumanizeFrequencyOperand from 'features/humanize/components/frequency_operand';

const TYPE_MAP = {
  event: HumanizeEventOperand,
  account_events: HumanizeEventOperand,
  property: HumanizeTraitOperand,
  score: HumanizeScoreOperand,
  score_trend: HumanizeTrendOperand,
  signed_up_at: HumanizeSignedUpAtOperand,
  last_active: HumanizeLastActiveOperand,
  group_trait: HumanizeGroupTraitOperand,
  count: HumanizeCountOperand,
  frequency:  HumanizeFrequencyOperand,
  activation_rate: HumanizeActivationRateOperand,
  activation_criteria: HumanizeActivationCriteria
};

const HumanizeOperand = ({ value, scope }) => {
  const Humanizer = TYPE_MAP[value.type];
  
  return <Humanizer type={value.type} value={value.filter} scope={scope} />;
};

HumanizeOperand.propTypes = {
  value: MobxTypes.observableObject.isRequired,
  scope: PropTypes.oneOf(['user', 'group'])
};

HumanizeOperand.defaultProps = {
  scope: 'user'
};

export default observer(HumanizeOperand);
