import React, { useState } from 'react';
import PropTypes from 'prop-types';
import Select from 'react-select';
import find from 'lodash/find';

import styles from './criteria_filter.module.scss';
import Humanize from 'features/humanize/components/activation_criteria';
import ListHeader from 'features/activation/components/shared/list_header';
import ActivationFilter from 'features/activation/components/shared/activation_filter';

const options = [
  { value: 'any', label: 'any' },
  { value: 'all', label: 'all' },
];

const CriteriaFilter = ({ criteria }) => {
  const [match, setMatch] = useState('all');

  const matchSelect = (
    <Select
      options={options}
      value={find(options, { value: match })}
      onChange={({ value }) => setMatch(value)}
    />
  );

  return (
    <div className={styles.container}>
      <h3>Activation criteria</h3>
      <section className={styles.listHeader}>
        <ListHeader>
         {matchSelect}
        </ListHeader>
      </section>
      <section>
        {criteria.map((item, index) => (
          <ActivationFilter
            key={index}
            title={<Humanize value={item} />}
          />
        ))}
      </section>
    </div>
  );
};

CriteriaFilter.propTypes = {
  criteria: PropTypes.arrayOf(PropTypes.object).isRequired,
}

export default CriteriaFilter;
