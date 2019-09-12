import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { FREQUENCIES, } from 'features/filters/constants/index';
import HumanizeAccountCriteriaOperand from 'features/humanize/components/activation_criteria';

@observer
class HumanizeAccountCriteriaContainer extends Component {
  static propTypes = {
    value: MobxTypes.observableObject.isRequired,
  };

  render () {
    const { value } = this.props;

    return (
      <HumanizeAccountCriteriaOperand
        criteria={value.criteria}
        frequencyOccurrence={value.frequencyOccurrence}
        frequencies={FREQUENCIES}
        frequencyValue={value.frequencyValue}
        period={value.period}
      />
    );
  }
}

export default HumanizeAccountCriteriaContainer;
