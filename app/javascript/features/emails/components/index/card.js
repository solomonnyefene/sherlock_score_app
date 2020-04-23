import Button from './button';
import Info from './info';
import PageTitle from 'components/page_title';
import React from 'react';
import { Link } from 'react-router-dom';
import { percentage } from 'util/format';

export default ({
  className,
  clicked,
  id,
  live,
  name,
  opened,
  replied,
  score_name: scoreName,
  sent,
}) => {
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
      onPress: () => deleteAlert(id),
    },
  ];

  const deleteAlert = (id) => {};

  const handlePercentage = (value) => (value ? percentage(value) : 'N/A');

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
          <Info title="Sent" value={sent || 'N/A'} />
          <Info title="Opened" value={handlePercentage(opened)} />
          <Info title="Clicked" value={handlePercentage(clicked)} />
          <Info title="Replied" value={handlePercentage(replied)} />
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
    css={{
      alignItems: 'center',
      display: 'flex',
      justifyContent: 'space-between',
      width: '65%',
    }}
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
