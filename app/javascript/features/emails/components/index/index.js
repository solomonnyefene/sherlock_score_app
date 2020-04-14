import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';

import Body from '../../../../components/body';
import Button from 'components/button_with_icon';
import Card from './card';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Subheading from 'components/subheading';
import api from '../../../../api';

const NewButton = () => (
  <Link to="/emails/new">
    <Button variant="primary">+ New Email</Button>
  </Link>
);

const SettingsButton = () => (
  <Link to="/emails/settings/signatures">
    <Button variant="outline">Email settings</Button>
  </Link>
);

const fetchEmails = () => api.get('/app/emails');

const Index = () => {
  const { data: emails = [], loading } = useQuery('emails', fetchEmails);

  return (
    <>
      <PageHeader
        actions={[<SettingsButton />, <NewButton />]}
        title={<PageTitle value="Emails" />}
      />
      {!loading && (
        <Wrapper>
          {emails.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <Title>
                {emails.length} email
                {emails.length !== 1 ? 's' : ''}
              </Title>
              {emails.map((email) => (
                <Card className="m-y-4" key={email.id} {...email} />
              ))}
            </>
          )}
        </Wrapper>
      )}
    </>
  );
};

const EmptyState = () => (
  <div className="flex flex-col items-center">
    <Title className="text-center">Automate your outreach</Title>
    <Body className="pb-4">Get started by creating your first email!</Body>
    <NewButton />
  </div>
);

const Wrapper = (props) => (
  <div
    css={{
      alignItems: 'center',
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      padding: '0 5%',
      width: '100%',
    }}
    {...props}
  />
);

const Container = (props) => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      flexDirection: 'column',
      width: '90%',

      '& > *:not(:first-child)': {
        margin: '10px 0',
      },
    }}
    {...props}
  />
);

const Title = (props) => (
  <Subheading
    css={{
      margin: '30px 0 20px 0',
      width: '100%',
    }}
    {...props}
  />
);

export default Index;
