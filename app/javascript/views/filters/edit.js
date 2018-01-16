import React, { Component } from 'react';
import FilterListView from 'views/filters/list';
import Filters from 'models/filters';
import FilterOptions from 'views/filters/filter_options';

class EditFilter extends Component {
  render () {
    const filter = new Filters.parse({ type: 'and', operands: [] });

    return (
      <FilterListView
        filter={filter}
        options={FilterOptions.PEOPLE_SEARCH}
        editable
      />
    );
  }
}

export default EditFilter;
