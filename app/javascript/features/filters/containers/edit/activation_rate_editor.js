import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';
import { GROUPED_NUMERIC_COMPARISON_MODES } from 'features/filters/constants/index';

@observer
class ActivationRateEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    min: PropTypes.number,
    max: PropTypes.number,
  };

  static defaultProps = {
    min: 0,
    max: 100,
  };

  render () {
    const { filter } = this.props;
    console.log('Aquy', filter)

    return (
      <ComparisonEditor
        filter={filter}
        min={0}
        max={100}
        options={GROUPED_NUMERIC_COMPARISON_MODES}
      />
    );
  }
}

export default ActivationRateEditorContainer;
