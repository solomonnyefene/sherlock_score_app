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
import { track } from '../../../../util/track';

const NewButton = () => (
  <Link to="/emails/new" onClick={() => track('Email created')}>
    <Button variant="primary">+ New Email</Button>
  </Link>
);

const SettingsButton = () => (
  <Link to="/emails/settings/signatures">
    <Button variant="outline">Outreach settings</Button>
  </Link>
);

const fetchEmails = () => api.get('/app/emails');

const Index = () => {
  const { data: emails = [], loading } = useQuery('emails', fetchEmails);

  React.useEffect(() => {
    track('Outreach viewed');
  }, []);

  return (
    <>
      <PageHeader
        actions={[<SettingsButton />, <NewButton />]}
        title={<PageTitle value="Outreach emails" />}
      />
      {!loading && (
        <div className="flex flex-col items-center w-full px-8 mb-12 border-box">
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
        </div>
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
