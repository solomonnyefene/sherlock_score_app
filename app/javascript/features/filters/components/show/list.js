import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { find, flatMap, noop } from 'lodash';
import { ALL } from 'features/date_picker/constants/index';
import Select from 'react-select';
import AddCondition from 'features/filters/containers/edit/add_condition';
import ExpressionTree from 'features/filters/containers/expression_tree';
import { withUseRole } from '../../../../lib/hooks/useRole';
import {
  LIST_TYPES,
  AND,
  OR,
  NODE_TYPES,
  DEFAULT_SCOPE,
  SCOPES,
} from 'features/filters/constants';
import ErrorList from 'features/filters/components/error_list';
import ListHeader from 'features/filters/components/list_header';

import styles from 'features/filters/components/show/list.module.scss';

const DEFAULT_OPTIONS = {
  operandSteps: false,
  listHeader: ListHeader,
  filterTypes: NODE_TYPES.map(({ key }) => key),
  listTypes: [AND, OR],
  dateRanges: ALL,
};

@observer
class List extends Component {
  static propTypes = {
    list: MobxTypes.observableObject.isRequired,
    disabled: PropTypes.bool,
    editable: PropTypes.bool,
    isNested: PropTypes.bool.isRequired,
    options: PropTypes.shape({
      listHeader: PropTypes.func,
      operandSteps: PropTypes.bool,
      listTypes: PropTypes.arrayOf(PropTypes.string),
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
    }),
    addText: PropTypes.string,
    type: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
    operands: MobxTypes.observableArray.isRequired,
    errors: PropTypes.arrayOf(PropTypes.string),
    scope: PropTypes.oneOf(SCOPES),
    onUpdate: PropTypes.func,
    operandsLimit: PropTypes.number,
  };

  static defaultProps = {
    disabled: false,
    editable: true,
    options: DEFAULT_OPTIONS,
    errors: [],
    scope: DEFAULT_SCOPE,
    onUpdate: noop,
  };

  _renderHeader() {
    const { editable, options } = this.props;
    const Header = options.listHeader || DEFAULT_OPTIONS.listHeader;

    return (
      <Header scope={options.scope} editable={editable}>
        {this._renderOperatorSelect()}
      </Header>
    );
  }

  _renderOperatorSelect() {
    const { editable, disabled, type, onChange } = this.props;
    const listTypes = this.props.options.listTypes || DEFAULT_OPTIONS.listTypes;
    const options = LIST_TYPES.filter((option) =>
      listTypes.includes(option.type)
    ).map((option) => ({ value: option.key, label: option.label }));
    const value = find(options, { value: type });

    if (editable) {
      return (
        <Select
          options={options}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      );
    }

    return <span>{value.label}</span>;
  }

  _renderOperand = (operand) => {
    const { disabled, editable, options, scope, onUpdate } = this.props;

    const classes = styles[options.operandSteps ? 'operandSteps' : 'operand'];

    return (
      <li key={operand.nodeId} className={classes}>
        <ExpressionTree
          editable={editable && !disabled}
          expressionTree={operand}
          options={options}
          scope={scope}
          onUpdate={onUpdate}
        />
      </li>
    );
  };

  _renderOperandList() {
    const { operands } = this.props;

    return <ul>{flatMap(operands, this._renderOperand)}</ul>;
  }

  render() {
    const {
      list,
      editable,
      isNested,
      errors,
      disabled,
      options,
      scope,
      onUpdate,
      operands,
      operandsLimit,
      checkPermission,
    } = this.props;
    const [hasEditScore, hasDeleteScore, hasCreateScore] = checkPermission([
      'score:update',
      'score:delete',
      'score:create',
    ]);
    return (
      <div>
        {!isNested && this._renderHeader()}
        {this._renderOperandList()}
        {!!errors.length && <ErrorList errors={errors} />}
        {
          !disabled &&
           <AddCondition
            editable={editable}
            list={list}
            disabled={
              disabled || (operandsLimit && operands.length >= operandsLimit)
            }
            options={options}
            scope={scope}
            onAdd={onUpdate}
          />
        }
        
      </div>
    );
  }
}

export default withUseRole(List);
