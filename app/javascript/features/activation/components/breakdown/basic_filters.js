import React from 'react';
import extend from 'lodash/extend';

import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import ExpressionTree from 'features/filters/containers/expression_tree';
import Segment from 'features/segments/stores/models/segment';

const ACTIVATION_STEPS_LIMIT = 8;

const BasicFilter = () => {
  const segment = new Segment(null, extend({}, DEFAULT_SEGMENT));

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
      />
    </>
  );
};

export default BasicFilter;
