import React, { useState } from 'react';

import ActivationFilter from 'features/activation/components/shared/activation_filter';
import Humanize from 'features/humanize/components/activation_criteria';
import Subheading from 'components/subheading';

export const CriteriaFilter = ({
  data = [],
  onChangeCriteria = () => {},
  scope = 'user',
  steps = []
}) => {
  const [criterias, setCriterias] = useState(steps);

  const handleCriteria = newCriteria => {
    setCriterias(newCriteria);
    onChangeCriteria(newCriteria);
  };

  const handleOnClick = (selected, value) => {
    const newCriterias = criterias;

    if (selected === 'check') {
      if (criterias.exclude.includes(value)) {
        newCriterias.exclude = criterias.exclude.filter(item => item !== value);
      }
      newCriterias.include = [...criterias.include, value];
      return handleCriteria(newCriterias);
    }

    if (selected === 'incomplete') {
      if (criterias.include.includes(value)) {
        newCriterias.include = criterias.include.filter(item => item !== value);
      }
      newCriterias.exclude = [...criterias.exclude, value];
      return handleCriteria(newCriterias);
    }

    newCriterias.exclude = criterias.exclude.filter(item => item !== value);
    newCriterias.include = criterias.include.filter(item => item !== value);
    handleCriteria(newCriterias);
  };

  const checkSelected = index => {
    if (criterias.include.includes(index)) return 'check';
    if (criterias.exclude.includes(index)) return 'incomplete';
    return null;
  };

  return (
    <div>
      <Subheading>Activation criteria</Subheading>
      <Container>
        {data.map((item, index) => (
          <ActivationFilter
            isSelected={checkSelected(index)}
            key={index}
            onClick={selected => handleOnClick(selected, item.position)}
            title={<Humanize value={item} scope={scope} />}
          />
        ))}
      </Container>
    </div>
  );
};

const Container = props => (
  <section
    css={{
      margin: '20px 0'
    }}
    {...props}
  />
);
