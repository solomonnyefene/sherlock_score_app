import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { DEFAULT_COMPARISON_MODE, } from 'features/filters/constants/index';
import PropertyFilter from 'features/filters/components/property_filter';

const propTypes = {
  filter: MobxTypes.observableObject.isRequired,
  showDateRange: PropTypes.bool.isRequired,
  options: PropTypes.shape({
    dateRanges: PropTypes.arrayOf(PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })),
  }).isRequired,
};

@observer
class PropertyFilterContainer extends Component {
  static propTypes = propTypes;

  setProperty = ({ value, }) => {
    const { filter, } = this.props;

    filter.update({
      property: value,
      comparisonMode: DEFAULT_COMPARISON_MODE,
    });
  };

  setComparisonMode = ({ value, }) => {
    const { filter, } = this.props;

    filter.updateComparisonMode(value);
  };

  setComparisonString = ({ target: { value, }, }) => {
    const { filter, } = this.props;

    filter.update({ comparisonString: value, });
  };

  setComparisonRangeMin = ({ target: { value, }, }) => {
    const { filter, } = this.props;

    filter.update({ comparisonRangeMin: value, });
  };

  setComparisonRangeMax = ({ target: { value, }, }) => {
    const { filter, } = this.props;

    filter.update({ comparisonRangeMax: value, });
  };

  render() {
    const { filter, showDateRange, options, } = this.props;

    return (
      <PropertyFilter
        property={filter.property}
        comparisonMode={filter.comparisonMode}
        comparisonString={filter.comparisonString}
        comparisonRangeMin={filter.comparisonRangeMin}
        comparisonRangeMax={filter.comparisonRangeMax}
        onChangeProperty={this.setProperty}
        onChangeMode={this.setComparisonMode}
        onChangeString={this.setComparisonString}
        onChangeMin={this.setComparisonRangeMin}
        onChangeMax={this.setComparisonRangeMax}
        dateRange={filter.dateRange}
        showDateRange={showDateRange}
        options={options}
      />
    );
  }
}

export default PropertyFilterContainer;
