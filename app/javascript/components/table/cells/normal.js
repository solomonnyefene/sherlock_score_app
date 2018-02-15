import React from 'react';
import Dash from './dash';

const Normal = ({ cellData, rowData }) => (
  !cellData
  ? <Dash />
  : <span>{ cellData }</span>
)

export default Normal;
