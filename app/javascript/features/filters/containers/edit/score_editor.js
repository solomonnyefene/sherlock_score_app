import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop, } from 'lodash';
import ComparisonEditor from 'features/filters/containers/edit/comparison_editor';
import { GROUPED_NUMERIC_COMPARISON_MODES } from 'features/filters/constants/index';

@observer
class ScoreEditorContainer extends Component {
  static propTypes = {
    filter: MobxTypes.observableObject.isRequired,
    min: PropTypes.number,
    max: PropTypes.number,
  };

  static defaultProps = {
    min: 0,
    max: 100,
  };

  _handleChangeComparisonMode = ({ value }) => {
    const { filter } = this.props;

    filter.update({ comparisonMode: value });
  };

  _handleChangeComparisonString = ({ target: { value } }) => {
    const { filter, min, max } = this.props;
    const coerced = parseInt(value, 10) || 0;
    const bounded = Math.max(min, Math.min(max, coerced))

    filter.update({ comparisonString: bounded });
  };

  render () {
    const { filter } = this.props;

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

export default ScoreEditorContainer;
