import React from 'react';
import Dash from './dash';

const Normal = ({ cellData }) => (
  cellData
  ? <span>{ cellData }</span>
  : <Dash />
)

export default Normal;
