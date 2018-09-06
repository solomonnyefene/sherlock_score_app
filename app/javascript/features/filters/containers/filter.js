import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import EventFilter from 'features/filters/containers/event_filter';
import PropertyFilter from 'features/filters/containers/property_filter';

const propTypes = {
  node: MobxTypes.observableObject.isRequired,
  showDateRange: PropTypes.bool,
  options: PropTypes.shape({
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

const defaultProps = {
  showDateRange: false,
};

const EDITORS = {
  event: EventFilter,
  property: PropertyFilter,
  score: <div/>
};

@observer
class FilterContainer extends Component {
  static propTypes = propTypes;
  static defaultProps = defaultProps;

  render() {
    const { node, showDateRange, options, } = this.props;
    const Editor = EDITORS[node.type];

    return (
      <Editor
        filter={node.filter}
        showDateRange={showDateRange}
        options={options}
      />
    );
  }
}

export default FilterContainer;
