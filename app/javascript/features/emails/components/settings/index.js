import React from 'react';

import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';

const Index = ({ history }) => {
  const links = [
    {
      label: 'Owner Assignment',
      to: `/`
    },
    {
      label: 'Dynamic Email Modules',
      to: `/`
    }
  ];

  return (
    <>
      <PageHeader
        title={<PageTitle value="Email settings" />}
        showNavigation
        links={links}
      />
      <Wrapper></Wrapper>
    </>
  );
};

const Wrapper = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      width: '100%'
    }}
    {...props}
  />
);

export default Index;
