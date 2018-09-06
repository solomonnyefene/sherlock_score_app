import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import List from 'features/filters/components/list';

const propTypes = {
  editable: PropTypes.bool.isRequired,
  list: MobxTypes.observableObject.isRequired,
  options: PropTypes.shape({
    listText: PropTypes.string,
    listTypes: PropTypes.arrayOf(PropTypes.string),
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

@observer
class ListContainer extends Component {
  static propTypes = propTypes;

  onChange = ({ value }) => {
    const { list, } = this.props;

    list.setOperator(value);
  };

  render() {
    const { editable, list, options, } = this.props;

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
      />
    );
  }
}

export default ListContainer;
