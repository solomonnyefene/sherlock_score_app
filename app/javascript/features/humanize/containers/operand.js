import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import HumanizeEventOperand from 'features/humanize/containers/event_operand';
import HumanizeTraitOperand from 'features/humanize/containers/trait_operand';
import HumanizeScoreOperand from 'features/humanize/containers/score_operand';

const HUMANIZEABLE_VALUES = [
  PropTypes.object,
  MobxTypes.observableObject,
];

const TYPE_MAP = {
  event: HumanizeEventOperand,
  property: HumanizeTraitOperand,
  score: HumanizeScoreOperand,
};

const HumanizeOperand = ({ value, }) => {
  const Humanizer = TYPE_MAP[value.type];

  return <Humanizer type={value.type} value={value.filter} />;
};

HumanizeOperand.propTypes = {
  value: PropTypes.oneOfType(HUMANIZEABLE_VALUES).isRequired,
};

export default observer(HumanizeOperand);
