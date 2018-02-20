import PropTypes from 'prop-types';
import React, { Component } from 'react';
import NewFilter from 'views/filters/new';
import PreviewFilter from 'views/filters/preview';
import Filters from 'models/filters';
import getScore from 'components/decorators/get_score';
import getTraits from 'components/decorators/get_traits';

@getScore({ loader: <h1>Loading…</h1> })
@getTraits({ loader: <h1>Loading…</h1> })
class NewSegment extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired
  };

  render () {
    const { product, score } = this.props;
    const filter = new Filters.parse({ type: 'and', operands: [] }, product);

    return (
      <div>
        <NewFilter filter={filter} />
        <PreviewFilter filter={filter} score={score} />
      </div>
    );
  }
}

export default NewSegment;
