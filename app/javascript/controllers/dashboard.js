import React, { Component } from 'react';
import Index from 'dashboard/index';
import Product from 'models/product';
import Score from 'models/score';
import { MOCK_PRODUCT_ID, MOCK_PRODUCT_CREDENTIALS } from 'config';

class Dashboard extends Component {
  state = {
    product: null,
    score: null,
    events: null
  };

  componentDidMount () {
    const mockProduct = new Product({
      id: MOCK_PRODUCT_ID,
      query_api_auth: MOCK_PRODUCT_CREDENTIALS
    });
    const score = new Score(mockProduct);

    Promise.all([
      mockProduct,
      score,
      mockProduct.getEvents().fetch()
    ]).then(function () {

    });
    // fetch score
    // fetch events
  }

  render () {
    const { product, score, events } = this.state;

    if (product && score && events) {
      return <Index product={product} score={score} events={events} />;
    } else {
      return <p>Loading...</p>;
    }
  }
}

export default Dashboard;
