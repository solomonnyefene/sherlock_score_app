import React from 'react';
import Select from 'react-select';

import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import TitleSubtitle from './title_subtitle';
import Card from './email_card';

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
              title="Dynamic email modules"
              subtitle="Set up modules with dynamic data you can insert in emails."
              link="/modules"
            />
          </Row>
          <Content>
            <Header>
              Configure modules for emails sent from
              <Select placeholder="select" />
              scoring profile
            </Header>
            <CardsContainer>
              <Card
                title="Increase activation rate"
                text="Include a helpful message to people who haven't met activation conditions"
                emoji="🚀"
                linkLabel="Configure →"
                link="/emails/settings/modules/1"
              />
              <Card
                title="Another module"
                text="Include a helpful message to people who haven't met activation conditions"
                emoji="🚀"
                linkLabel="Coming soon"
                link="/"
                disabled
              />
              <Card
                title="Have an idea?"
                text="What else would you like to see?"
                emoji="🤔"
                linkLabel="Let us know!"
                link="/"
                secondary
              />
            </CardsContainer>
          </Content>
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
      justifyContent: 'flex-start',
      marginBottom: '20px'
    }}
    {...props}
  />
);

const Content = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      width: '100%',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}
    {...props}
  />
);

const Header = props => (
  <div
    css={{
      border: '0px solid #DCDCDC',
      borderBottomWidth: '1px',
      padding: '1.5rem',
      boxSizing: 'border-box',
      fontWeight: 'bold',
      display: 'flex',
      width: '100%',
      alignItems: 'center',

      ['& > div']: {
        width: '200px',
        margin: '0 1rem'
      }
    }}
    {...props}
  />
);

const CardsContainer = props => (
  <div
    css={{
      width: '100%',
      boxSizing: 'border-box',
      padding: '1.5rem',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 416px))',
      gridColumnGap: '20px',
      gridRowGap: '10px'
    }}
    {...props}
  />
);

export default Index;
