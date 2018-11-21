import React, { Component } from 'react';
import PropTypes from 'prop-types';

import NewContainer from 'features/segments/containers/new/new'

class NewSegment extends Component {
  static propTypes = {
    scope: PropTypes.string.isRequired,
    product: PropTypes.object.isRequired,
  };

  render() {
    const { scope, product } = this.props

    return (
      <NewContainer scope={scope} product={product} />
    )
  }
};

export default NewSegment;
