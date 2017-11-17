import React, { Component } from 'react';
import mountQuery from 'query/mount';
import Query from './query';
import { MOCK_PRODUCT_CREDENTIALS, MOCK_PRODUCT_ID } from 'config';

const QUERY = 'people';

const mockProduct = {
  id: MOCK_PRODUCT_ID,
  getQueryAuth () {
    return `Basic ${MOCK_PRODUCT_CREDENTIALS}`;
  },
  get (key) {
    return this[key];
  }
};

class Test extends Component {
  componentWillMount () {
    mountQuery(QUERY, 'people_count', mockProduct);
  }

  render () {
    return <Query />
  }
}

export default Test;
