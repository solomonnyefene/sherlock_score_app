import PropTypes from 'prop-types';
import React, { Component } from 'react';
import NewFilter from 'views/filters/new';
import PreviewFilter from 'views/filters/preview';
import Filters from 'models/filters';
import getScore from 'components/decorators/get_score';
import getTraits from 'components/decorators/get_traits';
import getSegment from 'components/decorators/get_segment';

@getScore({ loader: <h1>Loading…</h1> })
@getTraits({ loader: <h1>Loading…</h1> })
@getSegment({ loader: <h1>Loading…</h1> })
class EditSegment extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    segment: PropTypes.object.isRequired
  };

  render () {
    const { product, score, segment } = this.props;
    const filter = new Filters.parse(segment.filter_definition, product);

    return (
      <div>
        <NewFilter filter={filter} />
        <PreviewFilter filter={filter} score={score} />
      </div>
    );
  }
}

export default EditSegment;
