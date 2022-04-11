import React, { Component, Fragment } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop, isFunction, rest } from 'lodash';
import Humanize from 'features/humanize/containers/humanize';
import Node from 'features/filters/components/show/node';
import { deepCamelizeKeys } from 'util/object';
import { DEFAULT_SCOPE, SCOPES } from 'features/filters/constants';
import Filter from 'features/filters/stores/models/filter';
import Dialog from 'components/dialog';
import { withUseRole } from '../../../../lib/hooks/useRole';
const CONFIRMATION = 'Are you sure you want to remove this condition?';

@observer
class NodeContainer extends Component {
  static propTypes = {
    editable: PropTypes.bool.isRequired,
    node: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
    options: PropTypes.shape({
      allowDelete: PropTypes.bool.isRequired,
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
    }).isRequired,
    onUpdate: PropTypes.func,
  };

  static defaultProps = {
    scope: DEFAULT_SCOPE,
    onUpdate: noop,
  };

  state = {
    hasConfirmationToRemove: false,
  };

  _onRemove = () => {
    const { node, onUpdate } = this.props;
    const { hasConfirmationToRemove } = this.state;
    const list = node.parentNode;

    if (hasConfirmationToRemove) {
      list.removeOperand(node);
    }

    if (isFunction(onUpdate)) {
      onUpdate();
    }
  };

  _onSave = (clone) => {
    const { node, onUpdate } = this.props;
    
    node.update(deepCamelizeKeys(clone.toObject));
    node.filter.update({data_type: clone.filter.data_type, dateRange: clone.filter.dateRange})
    onUpdate(node);
  };

  render() {
    const { editable, lookback, node, options, scope, checkPermission, ...rest } = this.props;
    const { hasConfirmationToRemove } = this.state;
    const hasDate = node.filter.requiresDateRange;
    const [
      hasEditPermission,
      hasDeletePermission,
      hasCreatePermission,
    ] = checkPermission(['score:update', 'score:delete', 'score:create']);
    const text = <Humanize type="operand" value={node} scope={scope} />;
    const dateRangeText = hasDate ? (
      <Humanize type="period" value={node.filter.dateRange} />
    ) : (
      ''
    );
    const clone = Filter.parse(node.toObject);
    return (
      <Fragment>
        <Dialog
          title="Confirm"
          message={CONFIRMATION}
          opened={hasConfirmationToRemove}
          onConfirm={() => {
            this._onRemove();
          }}
          onClose={() => {
            this.setState({ hasConfirmationToRemove: false });
          }}
        />
        <Node
          editable={hasEditPermission}
          node={node}
          clone={clone}
          text={text}
          dateRangeText={dateRangeText}
          onRemove={(e) => {
            this.setState({ hasConfirmationToRemove: true });
          }}
          onSave={this._onSave}
          errors={node.errorMessages}
          showDateRange={node.requiresDateRange}
          options={options}
          scope={scope}
        />
      </Fragment>
    );
  }
}

export default withUseRole(NodeContainer);
