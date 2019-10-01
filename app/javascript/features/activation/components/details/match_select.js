import React, { useState } from 'react';
import Select from 'react-select';

const options = [
  { value: 'any', label: 'any' },
  { value: 'all', label: 'all' }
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
