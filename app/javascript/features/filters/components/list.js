import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { find, flatMap } from 'lodash';
import { ALL, } from 'features/date_picker/constants/index';
import Select from 'react-select';
import AddCondition from 'features/filters/containers/edit/add_condition';
import ExpressionTree from 'features/filters/containers/expression_tree';
import { LIST_TYPES, AND, OR, } from 'features/filters/constants';
import ErrorList from 'features/filters/components/error_list';
import ListHeader from 'features/filters/components/list_header';

import styles from 'features/filters/components/list.scss';

const DEFAULT_OPTIONS = {
  listHeader: ListHeader,
  listTypes: [
    AND, OR,
  ],
  dateRanges: ALL,
};

const propTypes = {
  list: MobxTypes.observableObject.isRequired,
  disabled: PropTypes.bool,
  editable: PropTypes.bool,
  isNested: PropTypes.bool.isRequired,
  options: PropTypes.shape({
    listTypes: PropTypes.arrayOf(PropTypes.string),
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }),
  addText: PropTypes.string,
  type: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  operands: MobxTypes.observableArray.isRequired,
  errors: PropTypes.arrayOf(PropTypes.string),
};

const defaultProps = {
  disabled: false,
  editable: true,
  options: DEFAULT_OPTIONS,
  errors: [],
};

@observer
class List extends Component {
  static propTypes = propTypes;
  static defaultProps = defaultProps;

  renderHeader() {
    const { editable, options, } = this.props;
    const Header = options.listHeader || DEFAULT_OPTIONS.listHeader;

    return (
      <Header editable={editable}>
        {this.renderOperatorSelect()}
      </Header>
    );
  }

  renderOperatorSelect() {
    const {
      editable, disabled, type, onChange,
    } = this.props;
    const listTypes = this.props.options.listTypes || DEFAULT_OPTIONS.listTypes;
    const options = LIST_TYPES.filter(option => listTypes.includes(option.type)).map(option => ({ value: option.key, label: option.label }));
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

  renderOperand = (operand, index) => {
    const {
      disabled, editable, isNested, options,
    } = this.props;

    const rendered = [
      <li key={operand.nodeId}>
        <ExpressionTree
          editable={editable && !disabled}
          expressionTree={operand}
          options={options}
        />
      </li>,
    ];

    return rendered;
  };

  renderOperandList() {
    const { operands, } = this.props;

    return (
      <ul>
        {flatMap(operands, this.renderOperand)}
      </ul>
    );
  }

  renderErrors() {
    return <ErrorList errors={this.props.errors} />;
  }

  render() {
    const {
      list, editable, isNested, errors, disabled,
    } = this.props;

    return (
      <div>
        {!isNested && this.renderHeader()}
        {this.renderOperandList()}
        {!!errors.length && this.renderErrors()}
        <AddCondition
          editable={editable}
          list={list}
          disabled={disabled}
        />
      </div>
    );
  }
}

export default List;
