import React, { useState, useEffect } from 'react';
import extend from 'lodash/extend';
import { toJS } from 'mobx';

import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import ExpressionTree from 'features/filters/containers/expression_tree';
import Segment from 'features/segments/stores/models/segment';
import { observer } from 'mobx-react';

const ACTIVATION_STEPS_LIMIT = 8;

const BasicFilter = ({ segment, onUpdate, scope}) => {
  const handleUpdate = () => {
    const filter = {
      type: toJS(segment.filter.type),
      operands: segment.filter.toObject.operands
    }

    onUpdate(filter, segment)
  };

  return (
    <>
      <h4>Basic filters</h4>
      <ExpressionTree
        editable
        scope={scope}
        operandsLimit={ACTIVATION_STEPS_LIMIT}
        expressionTree={segment.filter}
        options={{
          scope,
          allowDelete: true,
          operandSteps: false
        }}
        onUpdate={handleUpdate}
      />
    </>
  );
};

export default observer(BasicFilter);
