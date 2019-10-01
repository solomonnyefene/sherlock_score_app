import React, { useState } from 'react';
import Select from 'react-select';
import find from 'lodash/find';

const options = [
  { value: 'any', label: 'ANY' },
  { value: 'all', label: 'ALL' }
];

const MatchSelect = () => {
  const [match, setMatch] = useState('all');

  return (
    <Select
      options={options}
      value={find(options, { value: match })}
      onChange={({ value }) => setMatch(value)}
    />
  );
};

export default MatchSelect;
