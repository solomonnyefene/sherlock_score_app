import React from 'react';
import PropTypes from 'prop-types';

import Graph from 'features/segmentation/components/graph';

const Segmentation = ({ scope, segmentId }) => {
  return (
    <div>
      <div>Segmentation</div>
      <div>Segment {segmentId}</div>
      <div>Scope {scope}</div>

      <Graph />
    </div>
  )
}

Segmentation.propTypes = {
  scope: PropTypes.oneOf(['group', 'user']).isRequired,
  segmentId: PropTypes.number.isRequired,
};

export default Segmentation;
