import React, { Component } from 'react';
import { PropTypes } from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import isFunction from 'lodash/isFunction';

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
    onUpdate: PropTypes.func,
    segment: MobxTypes.observableObject.isRequired,
  };

  _handleUpdate (node) {
    const { onUpdate } = this.props;

    if (node && node.type) {
      track('Segment filter updated', {
        'Filter type': node.type,
      });
    }

    if (isFunction(onUpdate)) {
      onUpdate(node);
    }
  }

  render () {
    const { segment, editable } = this.props;
    const scope = SCOPES[segment.scope];

    return (
      <div>
        {!segment.filter.isValid && (
          <Notice type="error" message={segment.filter.errorMessage} />
        )}
        <ExpressionTree
          expressionTree={segment.filter}
          scope={scope}
          editable={editable}
          onUpdate={this._handleUpdate.bind(this)}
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
