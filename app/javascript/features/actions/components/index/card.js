import PropTypes from 'prop-types';
import React from 'react';
import { Link } from 'react-router-dom';

import AccessWarning from 'components/access_warning';
import Button from 'features/emails/components/index/button';
import HubspotLogo from 'features/actions/assets/hubspot';
import PageTitle from 'components/page_title';
import SlackLogo from 'features/alerts/assets/slack';
import Subheading from 'components/subheading';
import WebhookLogo from 'features/actions/assets/webhook';
import IntercomLogo from 'features/actions/assets/intercom';
import {SegmentLogoSmall as SegmentLogo} from 'features/actions/assets/segment'

import { useRole } from '../../../../lib/hooks/useRole';

const ActionCard = ({
  action,
  connection,
  id,
  live,
  name,
  onClickDeleteItem,
  scoreName,
  trigger,
}) => {
  const { checkPermission } = useRole();
  const badges = [
    {
      text: live ? 'Live' : 'Paused',
      type: `${live ? '' : 'in'}active`,
    },
  ];

  const deleteAlert = (id) => onClickDeleteItem(id);
  const hasPermissions = checkPermission('action:delete');

  const moreActions = [
    {
      id: 'act_1',
      label: <DeleteButton disabled={!hasPermissions} />,
      key: 'delete-action',
      onPress: () => hasPermissions && deleteAlert(id),
    },
  ];

  const Channel = {
    Hubspot: <HubspotLogo />,
    Slack: <SlackLogo />,
    Webhook: <WebhookLogo />,
    Intercom: <IntercomLogo />,
    Segment: <SegmentLogo />
  };

  return (
    <Container>
      <MainContainer>
        <TitleContainer>
          <Link to={`/actions/${id}`}>
            <PageTitle clickable value={name} badges={badges} />
          </Link>
          <Subtitle>Score Profile: {scoreName}</Subtitle>
        </TitleContainer>
        <InfoContainer>
          <Column>
            <InfoTitle>Connection</InfoTitle>
            <div className="flex items-center">
              <ConnectionIcon icon={Channel[connection]} />
              <InfoText>{connection}</InfoText>
            </div>
          </Column>
          <Column>
            <InfoTitle>Trigger</InfoTitle>
            <InfoText>{trigger}</InfoText>
          </Column>
          <Column>
            <InfoTitle>Action</InfoTitle>
            <InfoText>{action}</InfoText>
          </Column>
        </InfoContainer>
      </MainContainer>
      <Button label="More" options={moreActions} />
    </Container>
  );
};

ActionCard.propTypes = {
  action: PropTypes.string.isRequired,
  connection: PropTypes.string.isRequired,
  id: PropTypes.number.isRequired,
  live: PropTypes.bool.isRequired,
  name: PropTypes.string.isRequired,
  onClickDeleteItem: PropTypes.func,
  trigger: PropTypes.string.isRequired,
};

ActionCard.defaultProps = {
  onClickDeleteItem: () => {},
};

const DeleteButton = ({ disabled = false }) =>
  disabled ? (
    <AccessWarning position="end" message="create new alerts">
      <span className="text-gray-400">Delete</span>
    </AccessWarning>
  ) : (
    'Delete'
  );

const Column = (props) => (
  <div css={{ flex: '1 1 30%', margin: '0 2rem' }} {...props} />
);

const Container = (props) => (
  <div
    css={{
      alignItems: 'center',
      backgroundColor: '#ffffff',
      border: '1px solid #DCDCDC',
      boxShadow: '0 4px 3px -3px #acacac',
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '1rem',
      padding: '1.3rem 1.5rem',
    }}
    {...props}
  />
);

const MainContainer = (props) => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      flex: '1',
      justifyContent: 'space-between',
    }}
    {...props}
  />
);

const TitleContainer = (props) => (
  <div
    css={{
      marginRight: 60,
      minWidth: 380,
    }}
    {...props}
  />
);

const InfoContainer = (props) => (
  <div
    css={{
      display: 'flex',
      flexBasis: '60%',
      justifyContent: 'flex-start',
    }}
    {...props}
  />
);

const Subtitle = (props) => (
  <span
    css={{
      color: '#ACACAC',
      fontSize: 14,
      padding: 8,
    }}
    {...props}
  />
);

const ConnectionIcon = (props) => (
  <span
    css={{
      '> svg': {
        marginRight: 10,
        verticalAlign: 'middle',
        width: 25,
      },
    }}
    {...props}
  >
    {props.icon}
  </span>
);

const InfoTitle = (props) => (
  <Subheading
    css={{
      color: '#ACACAC',
      fontSize: 14,
      fontWeight: 'normal',
      marginBottom: 16,
      marginTop: 0,
    }}
    {...props}
  />
);

const InfoText = (props) => <Subheading css={{ margin: 0 }} {...props} />;

export default ActionCard;
