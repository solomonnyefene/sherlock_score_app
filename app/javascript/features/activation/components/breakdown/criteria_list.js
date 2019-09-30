import React from 'react';

import BarCard from 'components/bar_card/components/card';

const CriteriaList = ({ data }) => (
  <div>
    <Header>Activation criteria breakdown</Header>
    {data.map(item => (
      <BarCard style={{ marginBottom: '1em' }} data={item} />
    ))}
  </div>
);

const Header = props => (
  <h4
    css={{
      fontFamily: "'Proxima Nova', 'Lato', sans-serif",
      borderBottom: '2px',
      borderBottomWidth: '2px',
      borderBottomColor: '#dddddd',
      borderBottomStyle: 'solid',
      marginBottom: '1em',
      padding: '1.5em 0'
    }}
    {...props}
  />
);

export default CriteriaList;
