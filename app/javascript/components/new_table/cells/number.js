import React from 'react';
import Dash from './dash';

const NumberCell = ({ value }) =>
  value ? (
    <div>
      <span>{value}</span>
    </div>
  ) : (
    <Dash />
  );

export default NumberCell;
