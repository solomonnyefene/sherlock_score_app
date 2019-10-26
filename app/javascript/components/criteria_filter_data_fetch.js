import React, { useState, useEffect } from 'react';
import { inject } from 'mobx-react';
import { CriteriaFilter } from '../features/activation/components/details/criteria_filter';

const Component = ({
  activationsStore,
  onChangeCriteria,
  scope,
  score,
  steps = []
}) => {
  const [data, setData] = useState([]);

  const loadActivations = () => {
    activationsStore.activations.loadActivations(score.id).then(response => {
      const { steps } = response.find(item => item.scope === scope);
      const mappedSteps = steps.map((item, index) => ({
        ...item,
        position: index
      }));

      setData(mappedSteps);
    });
  };

  useEffect(() => loadActivations(), [score, scope, loadActivations]);

  return (
    <CriteriaFilter
      data={data}
      onChangeCriteria={onChangeCriteria}
      scope={scope}
      steps={steps}
    />
  );
};

export default inject(['activationsStore'])(Component);
