import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import ExpressionTree from 'features/filters/containers/expression_tree';
import ListHeader from 'features/segments/components/shared/list_header';
import Notice from 'components/core/notice';
import { track } from 'util/track';

const SCOPES = {
  user: 'user',
  account: 'group',
};

@observer
class ConditionsContainer extends Component {
  static propTypes = {
    segment: MobxTypes.observableObject.isRequired,
  };

  _handleUpdate (node) {
    track('Segment filter updated', {
      'Filter type': node.type,
    });
  }

  render () {
    const { segment } = this.props;
    const scope = SCOPES[segment.scope];

    return (
      <div>
        {!segment.filter.isValid && (
          <Notice type="error" message={segment.filter.errorMessage} />
        )}
        <ExpressionTree
          expressionTree={segment.filter}
          scope={scope}
          editable
          onUpdate={this._handleUpdate}
          options={{
            allowDelete: true,
            scope: segment.scope,
            listHeader: ListHeader,
          }}
        />
      </div>
    );
  }
}

export default ConditionsContainer;
