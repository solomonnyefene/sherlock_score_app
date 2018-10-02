import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import ExpressionTree from 'features/filters/containers/expression_tree';
import Notice from 'components/core/notice';

@observer
class ConditionsContainer extends Component {
  static propTypes = {
    segment: MobxTypes.observableObject.isRequired,
  };

  render () {
    const { segment } = this.props;

    return (
      <div>
        {!segment.filter.isValid && (
          <Notice type="error" message={segment.filter.errorMessage} />
        )}
        <ExpressionTree
          expressionTree={segment.filter}
          editable
        />
      </div>
    );
  }
}

export default ConditionsContainer;
