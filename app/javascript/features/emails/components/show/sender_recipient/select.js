import React from 'react';
import Select from 'react-select';

import { css } from 'components/styling'

const Component = ({ label, options }) => {
  return (
    <Row>
      <Label>{label}</Label>
      <Select
        options={options}
        css={css`
          width: 60%;
          margin-left: 20px;

          & > div > div > div:first-child {
            overflow: visible;
          }
        `}
      />
    </Row>
  );
};

const Row = props => (
  <div
    css={{
      display: 'flex',
      width: '100%',
      alignItems: 'center',
      margin: ' 10px 0'
    }}
    {...props}
  />
);

const Label = props => (
  <span
    css={{
      width: '8%',
      fontWeight: 'bold'
    }}
    {...props}
  />
);

export default Component;
