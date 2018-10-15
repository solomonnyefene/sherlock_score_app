import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import List from 'features/filters/components/show/list';
import { DEFAULT_SCOPE, SCOPES, } from 'features/filters/constants/index';

@observer
class ListContainer extends Component {
  static propTypes = {
    editable: PropTypes.bool,
    list: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
    options: PropTypes.shape({
      listHeader: PropTypes.func,
      listTypes: PropTypes.arrayOf(PropTypes.string),
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(PropTypes.shape({
        value: PropTypes.string.isRequired,
        label: PropTypes.string.isRequired,
      })),
    }).isRequired,
  };

  static defaultProps = {
    editable: false,
    scope: DEFAULT_SCOPE,
  };

  onChange = ({ value }) => {
    const { list, } = this.props;

    list.setOperator(value);
  };

  render() {
    const { editable, list, options, scope, } = this.props;

    return (
      <List
        editable={editable}
        type={list.type}
        operands={list.operands}
        list={list}
        onChange={this.onChange}
        isNested={list.isNested}
        errors={list.errorMessages}
        options={options}
        scope={scope}
      />
    );
  }
}

export default ListContainer;
