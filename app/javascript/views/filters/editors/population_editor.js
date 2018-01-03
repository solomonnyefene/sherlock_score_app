import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Common from 'views/common';
import FilterVariable from './filter_variable';
import BackboneConnections from 'higher_orders/backbone_connections';

const NO_MESSAGE = 'no population selected';

class PopulationEditor extends Component {
  render () {
    const { editing, filter, filterValues: { population } } = this.props;

    if (editing) {
      return (
        <div className="filter-view--mixin">
          <Common.PopulationPicker
            containerClass="kms-picker-container filter-condition--picker-container"
            selectedItem={population}
            defaultLabel="Select population"
            onChange={population => filter.set({ population })}
          />
        </div>
      );
    } else {
      if (population) {
        return (
          <FilterVariable>{population.get('name')}</FilterVariable>
        );
      } else {
        return <span className="filter-editor--no-selection">{NO_MESSAGE} </span>;
      }
    }
  }
}

PopulationEditor.propTypes = {
  editing: PropTypes.bool,
  filter: PropTypes.object.isRequired,
  filterValues: PropTypes.shape({
    population: PropTypes.object
  })
};

export default BackboneConnections([
  { propName: 'filter', props: ['population'], full: true }
], PopulationEditor);
