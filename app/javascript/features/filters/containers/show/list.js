import List from 'features/filters/components/show/list';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { DEFAULT_SCOPE, SCOPES } from 'features/filters/constants/index';
import { noop } from 'lodash';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withUseRole } from '../../../../lib/hooks/useRole';
@observer
class ListContainer extends Component {
  static propTypes = {
    editable: PropTypes.bool,
    list: MobxTypes.observableObject.isRequired,
    onOperatorChange: PropTypes.func,
    onUpdate: PropTypes.func,
    operandsLimit: PropTypes.number,
    options: PropTypes.shape({
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          label: PropTypes.string.isRequired,
          value: PropTypes.string.isRequired,
        })
      ),
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      listHeader: PropTypes.func,
      listTypes: PropTypes.arrayOf(PropTypes.string),
    }).isRequired,
    scope: PropTypes.oneOf(SCOPES),
  };

  static defaultProps = {
    editable: false,
    onOperatorChange: noop,
    onUpdate: noop,
    scope: DEFAULT_SCOPE,
  };

  onChange = ({ value }) => {
    const { list, onOperatorChange } = this.props;

    list.setOperator(value);
    onOperatorChange(value);
  };

  render() {
    const {
      editable,
      list,
      onUpdate,
      operandsLimit,
      options,
      scope,
      checkPermission,
    } = this.props;
    const [hasEditScore, hasDeleteScore, hasCreateScore] = checkPermission([
      'score:update',
      'score:delete',
      'score:create',
    ]);
    console.log('PROPPPPP', this.props)
    console.log('ZZZZZZZZZZZZZZ', editable)
    return (
      <List
        editable={hasEditScore}
        errors={list.errorMessages}
        isNested={list.isNested}
        list={list}
        onChange={this.onChange}
        onUpdate={onUpdate}
        operands={list.operands}
        operandsLimit={operandsLimit}
        options={options}
        scope={scope}
        type={list.type}
        disabled={!editable}
      />
    );
  }
}

export default withUseRole(ListContainer);
