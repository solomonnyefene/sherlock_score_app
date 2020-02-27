import React from 'react';
import { Link } from 'react-router-dom';

import Button from 'components/button_with_icon';
import Card from './card';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Subheading from 'components/subheading';
import { emailCardMockData } from './card.stories';

// @TODO: Remove mock
const emails = [emailCardMockData, emailCardMockData];

const NewButton = () => (
  <Link to="/emails/new">
    <Button varienty="primary">+ New sequence</Button>
  </Link>
);

const SettingsButton = () => (
  <Link to="/emails/settings/assignment">
    <Button varienty="outline">Email settings</Button>
  </Link>
);

const Index = () => (
  <>
    <PageHeader
      actions={[<SettingsButton />, <NewButton />]}
      title={<PageTitle value="Email sequences" />}
    />
    <Wrapper>
      <Title>
        {emails.length} email sequence{emails.length !== 1 ? 's' : ''}
      </Title>
      {emails.map((email, index) => (
        <Card css={{ margin: '1rem 0' }} key={index} {...email} id={index} />
      ))}
    </Wrapper>
  </>
);

const Wrapper = props => (
  <div
    css={{
      alignItems: 'center',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      padding: '0 5%',
      width: '100%'
    }}
    {...props}
  />
);

const Container = props => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      flexDirection: 'column',
      width: '90%',

      '& > *:not(:first-child)': {
        margin: '10px 0'
      }
    }}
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
