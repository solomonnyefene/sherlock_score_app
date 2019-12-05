import React, { useState } from 'react';

import { css } from 'components/styling';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import Subheading from 'components/subheading';
import Card from './card';
import { emailCardMockData } from './card.stories';

// @TODO: Remove mock
const emails = [emailCardMockData, emailCardMockData];

const Index = ({ history }) => {
  const onClickNewAlert = () => {
    history.push('/emails/new');
  };

  const renderNewButton = () => (
    <Button varienty="primary" key="new" onClick={onClickNewAlert}>
      + New alert
    </Button>
  );

  const links = [
    {
      label: 'Sequence',
      to: `/emails`
    },
    {
      label: 'Report',
      to: `/`
    }
  ];

  return (
    <>
      <PageHeader
        actions={[renderNewButton()]}
        title={<PageTitle value="Email sequences" />}
        showNavigation
        links={links}
      />
      <Wrapper>
        <Container>
          <Title>
            {emails.length} email sequence{emails.length !== 1 ? 's' : ''}
          </Title>
          {emails.map((email, index) => (
            <Card {...email} id={index} />
          ))}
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

const Title = props => (
  <Subheading
    css={{
      margin: '30px 0 20px 0',
      width: '100%'
    }}
    {...props}
  />
);

export default Index;
