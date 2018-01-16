import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Select from 'components/km_select';

class FilterDropdown extends Component {
  state = {
    filters: []
  };

  componentDidMount () {
    const { product } = this.context;
    const token = document.querySelector('[name=csrf-token]').getAttribute('content');

    window.fetch(`/products/${product.id}/segments`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-Token': token
      },
      credentials: 'same-origin'
    }).then(response => response.json()).then((segments = []) => {
      const filters = segments.map(segment => ({
        name: segment.name,
        key: segment.id
      }))

      this.setState({ filters });
    });
  }

  render () {
    const { filters } = this.state;

    return (
      <Select options={filters} onChange={console.log} />
    );
  }
}

FilterDropdown.contextTypes = {
  product: PropTypes.object.isRequired
};

export default FilterDropdown;
