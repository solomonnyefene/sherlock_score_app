import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import isNil from 'lodash/isNil';
import find from 'lodash/find';
import { toJS } from 'mobx';

import { injectStores } from 'lib/stores';
import Subheading from 'components/subheading';
import Humanize from 'features/humanize/components/activation_criteria';
import ListHeader from 'features/activation/components/shared/list_header';
import ActivationFilter from 'features/activation/components/shared/activation_filter';
import MatchSelect from 'features/activation/components/details/match_select';

const stores = {
  activationsStore: 'activationsStore'
};

const CriteriaFilter = ({ activationsStore, score, scope, onChangeCriteria }) => {
  const [data, setData] = useState([]);
  const [criterias, setCriterias] = useState({
    include: [],
    exclude: []
  });

  useEffect(() => {
    loadActivations();
  }, [score, scope]);

  const loadActivations = () => {
    activationsStore.activations.loadActivations(score.id).then(response => {
      const { steps } = response.find(item => item.scope === scope);

      const filteredSteps = toJS(steps).filter(item => item.type === 'event');
      setData(filteredSteps);
    });
  };

  const handleCriteria = (newCriteria) => {
    setCriterias(newCriteria)
    onChangeCriteria(newCriteria)
  }

  const handleOnClick = (selected, value) => {
    const newCriterias = criterias;

    if (selected === 'check') {
      if (criterias.exclude.includes(value)) {
        newCriterias.exclude = criterias.exclude.filter(
          item => JSON.stringify(item) !== JSON.stringify(value)
        );
      }
      newCriterias.include = [...criterias.include, value];
      return handleCriteria(newCriterias);
    }

    if (selected === 'incomplete') {
      if (criterias.include.includes(value)) {
        newCriterias.include = criterias.include.filter(
          item => JSON.stringify(item) !== JSON.stringify(value)
        );
      }
      newCriterias.exclude = [...criterias.exclude, value];
      return handleCriteria(newCriterias);
    }

    newCriterias.exclude = criterias.exclude.filter(
      item => JSON.stringify(item) !== JSON.stringify(value)
    );
    newCriterias.include = criterias.include.filter(
      item => JSON.stringify(item) !== JSON.stringify(value)
    );
    handleCriteria(newCriterias);
  };

  return (
    <div>
      <Subheading>Activation criteria</Subheading>
      <Header>
        <ListHeader>
          <MatchSelect />
        </ListHeader>
      </Header>
      <section>
        {data.map((item, index) => (
          <ActivationFilter
            key={index}
            title={<Humanize value={item} />}
            onClick={selected => handleOnClick(selected, item)}
          />
        ))}
      </section>
    </div>
  );
};

const Header = props => (
  <section
    css={{
      margin: '20px 0'
    }}
    {...props}
  />
);

CriteriaFilter.propTypes = {
  score: PropTypes.number.isRequired,
  scope: PropTypes.string.isRequired
};

export default injectStores(stores)(CriteriaFilter);
