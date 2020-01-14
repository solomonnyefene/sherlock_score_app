import React from 'react';
import PropTypes from 'prop-types';
import { useHistory } from 'react-router-dom';

import SlackLogo from 'features/alerts/assets/slack';
import HubspotLogo from 'features/workflows/assets/hubspot';
import PageTitle from 'components/page_title';
import Button from 'features/emails/components/index/button';
import Info from 'features/emails/components/index/info';
import { css } from 'components/styling';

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
  const history = useHistory();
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
          <span onClick={() => history.push(`/workflows/${id}`)}>
            <PageTitle clickable value={name} badges={badges} />
          </span>
          <Subtitle>Score Profile: Trial accounts</Subtitle>
        </TitleContainer>
        <InfoContainer>
          <Info
            title="Connection"
            value={connection}
            icon={<SlackIcon icon={Channel[connection]} />}
            titleColor="#ACACAC"
          />
          <Info title="Trigger" value={trigger} titleColor="#ACACAC" />
          <Info title="Action" value={action} titleColor="#ACACAC" />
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
    css={css`
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex: 1;
      max-width: 60%;
    `}
    {...props}
  />
);

const TitleContainer = props => (
  <div
    css={css`
      min-width: 380px;
      margin-right: 60px;
    `}
    {...props}
  />
);

const InfoContainer = props => (
  <div
    css={css`
      display: grid;
      grid-template-columns: repeat(3, 180px);
    `}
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

const SlackIcon = props => (
  <span
    css={css`
      > svg {
        width: 25px;
        margin-right: 10px;
        vertical-align: middle;
      }
    `}
    {...props}
  >
    {props.icon}
  </span>
);

export default WorkflowCard;
