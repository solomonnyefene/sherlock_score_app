import React, { Component } from 'react';
import PropTypes from 'prop-types';

import NewContainer from 'features/segments/containers/new/new'

class NewSegment extends Component {
  static propTypes = {
    scope: PropTypes.string.isRequired,
    product: PropTypes.object.isRequired,
    onSave: PropTypes.func,
    onCancel: PropTypes.func,
  };

  render() {
    const {
      scope,
      product,
      onSave,
      onCancel,
    } = this.props

    return (
      <NewContainer
        scope={scope}
        product={product}
        onSave={onSave}
        onCancel={onCancel}
      />
    )
  }
};

export default NewSegment;
