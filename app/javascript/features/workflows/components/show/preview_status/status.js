import React from 'react';
import size from 'lodash/size';

import Badge from 'components/badge';
import ButtonWithIcon from 'components/button_with_icon';
import PayBanner from './pay_banner';
import {
  SectionContent,
  SectionTitle
} from 'features/workflows/components/show/step';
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
  isLive,
  isNewWorkflow,
  onClickLiveButton,
  onSaveWorkflow,
  premiumChannel,
  saveButton,
  workflow
}) => {
  const SaveButton = saveButton;

  const handleSetLive = () => onClickLiveButton();

  const handleSaveLink = async e => {
    e.preventDefault();
    await onSaveWorkflow(false);
  };

  return (
    <Container>
      {isNewWorkflow ? (
        <>
          <SectionTitle>Status</SectionTitle>
          <Text>
            When you save it, the action will be updated to reflect your
            changes.
          </Text>
          <ButtonWithIcon
            icon={faPlayCircle}
            iconColor="#FFF"
            varienty="second"
            onClick={!premiumChannel && handleSetLive}
            disabled={premiumChannel}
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
          <SectionContent>
            <StatusWrapper>
              <StatusTitle>This action is currently</StatusTitle>
              {renderBadge(workflow, isLive)}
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
    </Container>
  );
};

const Text = props => (
  <p css={{ fontSize: '14px', margin: '15px 0' }} {...props} />
);

const SaveLink = props => (
  <a
    css={{
      fontSize: '14px',
      color: '#4d556a',
      marginTop: '1rem',
      cursor: 'pointer'
    }}
    {...props}
  />
);

const Container = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start'
    }}
    {...props}
  />
);

const StatusWrapper = props => (
  <div
    css={{
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      padding: '5px 0px'
    }}
    {...props}
  />
);

const StatusTitle = props => (
  <strong
    css={{
      marginRight: '10px',
      marginBottom: '10px'
    }}
    {...props}
  />
);

export default Status;
