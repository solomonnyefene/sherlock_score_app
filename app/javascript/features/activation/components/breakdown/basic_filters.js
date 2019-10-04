import React, { useState, useEffect } from 'react';
import extend from 'lodash/extend';
import { toJS } from 'mobx';

import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import ExpressionTree from 'features/filters/containers/expression_tree';
import Segment from 'features/segments/stores/models/segment';

const ACTIVATION_STEPS_LIMIT = 8;

const BasicFilter = ({ onUpdate }) => {
  const [segment, setSegment] = useState(
    new Segment(null, extend({ filterValues: [] }, DEFAULT_SEGMENT))
  );

  const handleUpdate = value => {
    const filterValues = [...segment.filterValues, value]
    const newSegment = segment
    newSegment.filterValues = filterValues
    
    setSegment(newSegment)
    onUpdate(filterValues)
  };

  return (
    <>
      <h4>Basic filters</h4>
      <ExpressionTree
        editable
        scope="user"
        operandsLimit={ACTIVATION_STEPS_LIMIT}
        expressionTree={segment.filter}
        options={{
          scope: 'user',
          allowDelete: true,
          operandSteps: false
        }}
        onUpdate={handleUpdate}
      />
    </>
  );
};

export default BasicFilter;
