import React from 'react';

import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import TitleSubtitle from './title_subtitle';
import { css } from 'components/styling';

const Index = ({ history }) => {
  const links = [
    {
      label: 'Owner Assignment',
      to: `/emails/settings/assignment`
    },
    {
      label: 'Dynamic Email Modules',
      to: `/emails/settings/modules`
    }
  ];

  return (
    <>
      <PageHeader
        title={<PageTitle value="Email settings" />}
        showNavigation
        links={links}
      />
      <Wrapper>
        <Container>
          <Row>
            <TitleSubtitle
              title="Owner assignment"
              subtitle="Automate emails from account owners to recipients"
              link="/assingment"
            />
            <Button varienty="primary">Save changes</Button>
          </Row>
          <Content></Content>
        </Container>
      </Wrapper>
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

const Container = props => (
  <div
    css={css`
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 90%;

      & > *:not(:first-child) {
        margin: 10px 0;
      }
    `}
    {...props}
  />
);

const Row = props => (
  <div
    css={{
      width: '100%',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      marginBottom: '20px'
    }}
    {...props}
  />
);

const Content = props => (
  <div
    css={{
      display: 'flex',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      padding: '1rem',
      width: '100%',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}
    {...props}
  />
);

export default Index;
