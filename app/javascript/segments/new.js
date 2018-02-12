import PropTypes from 'prop-types';
import React, { Component } from 'react';
import NewFilter from 'views/filters/new';
import Filters from 'models/filters';
import getEvents from 'components/decorators/get_events';

@getEvents({ loader: <h1>Loading…</h1> })
class NewSegment extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired
  };

  render () {
    const { product } = this.props;
    const filter = new Filters.parse({ type: 'and', operands: [] }, product);

    return <NewFilter filter={filter} />;
  }
}

export default NewSegment;
