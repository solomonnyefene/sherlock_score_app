import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

import SlackLogo from 'features/alerts/assets/slack';
import HubspotLogo from 'features/workflows/assets/hubspot';
import PageTitle from 'components/page_title';
import Button from 'features/emails/components/index/button';
import Subheading from 'components/subheading';

const WorkflowCard = ({
  id,
  name,
  connection,
  trigger,
  action,
  live,
  onClickDeleteItem,
  onClickToggleLive
}) => {
  const badges = [
    {
      text: live ? 'Live' : 'Paused',
      type: `${live ? '' : 'in'}active`
    }
  ];

  const deleteAlert = id => onClickDeleteItem(id);

  const moreActions = [
    {
      id: 'act_1',
      label: 'Delete',
      key: 'delete-action',
      onPress: () => deleteAlert(id)
    }
  ];

  const Channel = {
    slack: <SlackLogo />,
    hubspot: <HubspotLogo />
  };

  return (
    <Container>
      <MainContainer>
        <TitleContainer>
          <Link to={`/workflows/${id}`}>
            <PageTitle clickable value={name} badges={badges} />
          </Link>
          <Subtitle>Score Profile: Trial accounts</Subtitle>
        </TitleContainer>
        <InfoContainer>
          <div>
            <InfoTitle>Connection</InfoTitle>
            <InfoText>
              <ConnectionIcon icon={Channel[connection]} /> {connection}
            </InfoText>
          </div>
          <div>
            <InfoTitle>Trigger</InfoTitle>
            <InfoText>{trigger}</InfoText>
          </div>
          <div>
            <InfoTitle>Action</InfoTitle>
            <InfoText>{action}</InfoText>
          </div>
        </InfoContainer>
      </MainContainer>
      <Button label="More" options={moreActions} />
    </Container>
  );
};

WorkflowCard.propTypes = {
  id: PropTypes.number.isRequired,
  name: PropTypes.string.isRequired,
  connection: PropTypes.string.isRequired,
  trigger: PropTypes.string.isRequired,
  action: PropTypes.string.isRequired,
  live: PropTypes.bool.isRequired,
  onClickDeleteItem: PropTypes.func,
  onClickToggleLive: PropTypes.func
};

WorkflowCard.defaultProps = {
  onClickDeleteItem: () => {},
  onClickToggleLive: () => {}
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      boxShadow: '0 4px 3px -3px #acacac',
      border: '1px solid #DCDCDC',
      backgroundColor: '#ffffff',
      padding: '1.3rem 1.5rem',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}
    {...props}
  />
);

const MainContainer = props => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      flex: '1',
      maxWidth: '60%'
    }}
    {...props}
  />
);

const TitleContainer = props => (
  <div
    css={{
      minWidth: '380px',
      marginRight: '60px'
    }}
    {...props}
  />
);

const InfoContainer = props => (
  <div
    css={{
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 180px)',
      '> div': {
        padding: '8px'
      }
    }}
    {...props}
  />
);

const Subtitle = props => (
  <span
    css={{
      fontSize: '14px',
      padding: '8px',
      color: '#ACACAC'
    }}
    {...props}
  />
);

const ConnectionIcon = props => (
  <span
    css={{
      '> svg': {
        width: '25px',
        marginRight: '10px',
        verticalAlign: 'middle'
      }
    }}
    {...props}
  >
    {props.icon}
  </span>
);

const InfoTitle = props => (
  <Subheading
    css={{
      color: '#ACACAC',
      fontSize: '14px',
      marginBottom: '16px',
      marginTop: '0',
      fontWeight: 'normal'
    }}
    {...props}
  />
);

const InfoText = props => <Subheading css={{ margin: '0' }} {...props} />;
export default WorkflowCard;
