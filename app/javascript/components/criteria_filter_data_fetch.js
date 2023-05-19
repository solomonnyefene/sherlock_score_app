import React, { useState, useEffect } from 'react';
import { inject } from 'mobx-react';
import { CriteriaFilter } from '../features/activation/components/details/criteria_filter';

const Component = ({
  activationsStore: { activations },
  onChangeCriteria,
  scope,
  score,
  steps = [],
}) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    activations.loadActivations(score.id).then((response) => {
      const { steps } = response.find((item) => item.scope === scope);
      const mappedSteps = steps.map((item, index) => ({
        ...item,
        position: index,
      }));

      setData(mappedSteps);
    });
  }, [score, scope, activations]);

  return (
    <></>
    // <CriteriaFilter
    //   data={data}
    //   onChangeCriteria={onChangeCriteria}
    //   scope={scope}
    //   steps={steps}
    // />
  );
};

export default inject(['activationsStore'])(Component);
