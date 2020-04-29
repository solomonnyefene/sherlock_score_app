import Button from './button';
import Info from './info';
import PageTitle from 'components/page_title';
import React from 'react';
import api from '../../../../api';
import { Link } from 'react-router-dom';
import { percentage } from 'util/format';
import { queryCache, useMutation } from 'react-query';
import { track } from 'util/track';

export default ({
  className,
  clicked,
  id,
  insights,
  live,
  name,
  opened,
  replied,
  score_name: scoreName,
  sent,
}) => {
  const [deleteEmail] = useMutation((id) => api.delete(`/app/emails/${id}`), {
    onSuccess: () => {
      track('Email deleted');
      queryCache.refetchQueries('emails');
    },
  });
  const badges = [
    {
      text: live ? 'Live' : 'Paused',
      type: `${live ? '' : 'in'}active`,
    },
  ];

  const moreActions = [
    {
      id: 'act_1',
      key: 'delete-action',
      label: 'Delete',
      onPress: () => deleteEmail(id),
    },
  ];

  return (
    <Container className={className}>
      <MainContainer>
        <div>
          <Link to={`/emails/${id}/insights`}>
            <PageTitle clickable value={name} badges={badges} />
          </Link>
          <Subtitle>Score Profile: {scoreName}</Subtitle>
        </div>
        <InfoContainer>
          <Info title="Sent" value={insights?.sent} />
          <Info title="Opened" value={insights?.opened} />
          <Info title="Clicked" value={insights?.clicked} />
          <Info title="Replied" value={insights?.replied} />
        </InfoContainer>
      </MainContainer>
      <Button label="More" options={moreActions} />
    </Container>
  );
};

const Container = (props) => (
  <div
    css={{
      alignItems: 'center',
      backgroundColor: '#ffffff',
      border: '1px solid #DCDCDC',
      boxShadow: '0 4px 3px -3px #acacac',
      display: 'flex',
      justifyContent: 'space-between',
      padding: '1rem',
      width: '100%',
    }}
    {...props}
  />
);

const MainContainer = (props) => (
  <div
    className="flex flex-initial w-3/4 items-center justify-between"
    {...props}
  />
);

const InfoContainer = (props) => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',

      '*': {
        margin: '0 0.5rem',
      },
    }}
    {...props}
  />
);

const Subtitle = (props) => (
  <span
    css={{
      fontSize: '14px',
      padding: '8px',
    }}
    {...props}
  />
);
