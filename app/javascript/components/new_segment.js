import React, { Component } from 'react';
import PropTypes from 'prop-types';

import NewContainer from 'features/segments/containers/new/new'

class NewSegment extends Component {
  static propTypes = {
    scope: PropTypes.string.isRequired,
    product: PropTypes.object.isRequired,
    onCancel: PropTypes.func,
  };

  render() {
    const {
      scope,
      product,
      onCancel,
    } = this.props

    return (
      <NewContainer
        scope={scope}
        product={product}
        onCancel={onCancel}
      />
    )
  }
};

export default NewSegment;
