import React from 'react';
import size from 'lodash/size';

import Badge from 'components/badge';
import ButtonWithIcon from 'components/button_with_icon';
import PayBanner from './pay_banner';
import PlanUpgradeModal from '../../../../../components/plan_upgrade_modal';
import { AccountContext } from '../../../../../lib/context';
import {
  SectionContent,
  SectionTitle,
} from 'features/actions-beta/components/show/step';
import { faPlayCircle } from 'start_up/FontAwesome';

const renderBadge = (alert, isLive) => {
  const type =
    size(alert) > 0 ? (isLive.value ? 'active' : 'inactive') : 'inverted';

  const text = size(alert) > 0 ? (isLive.value ? 'Live' : 'Paused') : 'Draft';

  return (
    <Badge style={{ marginBottom: '10px' }} type={type}>
      {text}
    </Badge>
  );
};

const Status = ({
  action,
  isLive,
  isNewAction,
  onClickLiveButton,
  onSaveAction,
  premiumChannel,
  saveButton: SaveButton,
}) => {
  const {
    limits: { actions: { count, limited } = {} } = { actions: {} },
  } = React.useContext(AccountContext);
  const [showUpgradeModal, setShowUpgradeModal] = React.useState(false);

  const handleSetLive = () => {
    if (limited) {
      setShowUpgradeModal(true);
    } else {
      !premiumChannel && onClickLiveButton();
    }
  };

  const handleSaveLink = async (e) => {
    e.preventDefault();
    await onSaveAction(false);
  };

  return (
    <Container>
      {isNewAction ? (
        <>
          <SectionTitle>Status</SectionTitle>
          <Text>
            When you save it, the action will be updated to reflect your
            changes.
          </Text>
          <ButtonWithIcon
            icon={faPlayCircle}
            iconColor="#FFF"
            variant="second"
            onClick={handleSetLive}
            disabled={premiumChannel || limited}
          >
            Set Live
          </ButtonWithIcon>
          <SaveLink onClick={!premiumChannel && handleSaveLink}>
            Or Save and exit
          </SaveLink>
        </>
      ) : (
        <>
          <SectionTitle>Status</SectionTitle>
          <SectionContent className="flex flex-col items-start">
            <StatusWrapper>
              <StatusTitle>This action is currently</StatusTitle>
              {renderBadge(action, isLive)}
            </StatusWrapper>
            <Text>
              When you save it, the action will be updated to reflect your
              changes.
            </Text>
            <SaveButton />
          </SectionContent>
        </>
      )}
      {premiumChannel && <PayBanner feature={premiumChannel} />}
      <PlanUpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title={`Your plan is limited to ${count} live actions`}
      />
    </Container>
  );
};

const Text = (props) => (
  <p css={{ fontSize: '14px', margin: '15px 0' }} {...props} />
);

const SaveLink = (props) => (
  <a
    css={{
      fontSize: '14px',
      color: '#4d556a',
      marginTop: '1rem',
      cursor: 'pointer',
    }}
    {...props}
  />
);

const Container = (props) => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
    }}
    {...props}
  />
);

const StatusWrapper = (props) => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      padding: '5px 0px',
    }}
    {...props}
  />
);

const StatusTitle = (props) => (
  <strong
    css={{
      marginRight: '10px',
      marginBottom: '10px',
    }}
    {...props}
  />
);

export default Status;
