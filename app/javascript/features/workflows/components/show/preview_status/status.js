import React from 'react';
import size from 'lodash/size';

import {
  SectionTitle,
  SectionContent
} from 'features/workflows/components/show/step';
import { faPlayCircle } from 'start_up/FontAwesome';
import Badge from 'components/badge';
import ButtonWithIcon from 'components/button_with_icon';

const renderBadge = (alert, isLive) => {
  const type =
    size(alert) > 0 ? (isLive.value ? 'active' : 'inactive') : 'inverted';

  const text = size(alert) > 0 ? (isLive.value ? 'Live' : 'Paused') : 'Draft';

  return (
    <Badge type={type} style={{ marginLeft: 10 }}>
      {text}
    </Badge>
  );
};

const Status = ({
  isNewWorkflow,
  isLive,
  workflow,
  saveButton,
  onClickLiveButton,
  onSaveWorkflow
}) => {
  const SaveButton = saveButton;

  const handleSetLive = async () => {
    await onClickLiveButton();
  };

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
            When you save it, the workflow will be updated to reflect your
            changes.
          </Text>
          <ButtonWithIcon
            icon={faPlayCircle}
            iconColor="#FFF"
            varienty="second"
            onClick={handleSetLive}
          >
            Set Live
          </ButtonWithIcon>
          <SaveLink onClick={handleSaveLink}>Or Save and exit</SaveLink>
        </>
      ) : (
        <>
          <SectionTitle>Status</SectionTitle>
          <SectionContent>
            <small>
              <strong>This workflow is currently</strong>
              {renderBadge(workflow, isLive)}
            </small>
            <Text>
              When you save it, the workflow will be updated to reflect your
              changes.
            </Text>
            <SaveButton />
          </SectionContent>
        </>
      )}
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

export default Status;
