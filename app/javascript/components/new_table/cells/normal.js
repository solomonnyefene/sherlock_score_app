import React from 'react';
import Dash from './dash';

const Normal = ({ cellData }) =>
  cellData ? <Data>{cellData}</Data> : <Dash />;

const Data = props => (
  <div
    css={{
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      width: '85%'
    }}
    {...props}
  />
);

export default Normal;
