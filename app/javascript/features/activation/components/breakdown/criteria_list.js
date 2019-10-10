import React, { useState, useEffect } from 'react';
import { toJS } from 'mobx';

import { percentage } from 'util/format';
import BarCard from 'components/bar_card/components/card';
import { injectStores } from 'lib/stores';

const stores = {
  activationsStore: 'activationsStore'
};

const CriteriaList = ({ activationsStore, scope, score, breakdown }) => {
  const [data, setData] = useState([]);

  useEffect(() => {
    loadActivations();
  }, [score, scope, breakdown]);

  const loadActivations = () => {
    activationsStore.activations.loadActivations(score.id).then(response => {
      const { steps } = response.find(item => item.scope === scope);
      const mappedSteps = toJS(steps).map((item, index) => ({
        percentage: breakdown
          ? percentage(breakdown[`avg_activation_step_${index}`])
          : '-',
        info: {
          type: 'activation_criteria',
          filter: item
        }
      }));

      setData(mappedSteps);
    });
  };

  return (
    <div>
      <Header>Activation criteria breakdown</Header>
      {data &&
        data.map((item, index) => (
          <BarCard
            key={`barcard-${index}`}
            style={{ marginBottom: '1em' }}
            data={item}
            scope={scope}
          />
        ))}
    </div>
  );
};

const Header = props => (
  <h4
    css={{
      fontFamily: "'Proxima Nova', 'Lato', sans-serif",
      borderBottom: '2px',
      borderBottomWidth: '2px',
      borderBottomColor: '#dddddd',
      borderBottomStyle: 'solid',
      marginBottom: '1em',
      padding: '1.5em 0'
    }}
    {...props}
  />
);

export default injectStores(stores)(CriteriaList);
