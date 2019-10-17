import React, { useState, useEffect } from 'react';
import { inject } from 'mobx-react';
import { toJS } from 'mobx';

import BarCard from 'components/bar_card/components/card';
import Subheading from 'components/subheading';
import { percentage } from 'util/format';

const CriteriaList = ({ activationsStore, breakdown, scope, score }) => {
  const [data, setData] = useState([]);

  useEffect(
    () => {
      loadActivations();
    },
    [score, scope, breakdown]
  );

  const loadActivations = () => {
    activationsStore.activations.loadActivations(score.id).then(response => {
      const { steps } = response.find(item => item.scope === scope);
      const mappedSteps = toJS(steps).map((item, index) => ({
        percentage: breakdown
          ? percentage(breakdown[`avg_activation_step_${index}`])
          : '-',
        info: {
          filter: item,
          type: 'activation_criteria'
        }
      }));

      setData(mappedSteps);
    });
  };

  return (
    <>
      <Header>Activation criteria breakdown</Header>
      {data &&
        data.map((item, index) => (
          <BarCard
            data={item}
            key={`barcard-${index}`}
            scope={scope}
            style={{ marginBottom: '1rem' }}
          />
        ))}
    </>
  );
};

const Header = props => (
  <Subheading
    css={{
      borderBottomColor: '#ddd',
      borderBottomStyle: 'solid',
      borderBottomWidth: 2,
      marginBottom: '1rem',
      padding: '1.1rem 0'
    }}
    {...props}
  />
);

export default inject(['activationsStore'])(CriteriaList);
