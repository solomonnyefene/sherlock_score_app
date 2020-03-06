import React, { useState } from 'react';
import { useInput, useBoolean } from 'react-hanger';
import { Link } from 'react-router-dom';

import Button from 'components/button_with_icon';
import Conditions from '../../../../components/email_conditions';
import Content from '../../../../components/email_content';
import DropdownButton from '../index/button';
import EmailSenderRecipient from '../../../../components/email_sender_recipient';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Sidebar from '../../../../components/sidebar';
import UserAccount from './user_account';
import { faPlayCircle, faPauseCircle } from 'start_up/FontAwesome';
import { injectStores } from 'lib/stores';

const STEPS = [
  {
    key: 'userAccount',
    name: 'Account or User'
  },
  {
    key: 'conditions',
    name: 'Entry conditions'
  },
  {
    key: 'senderRecipient',
    name: 'Sender and Recipient'
  },
  {
    key: 'content',
    name: 'Content'
  }
];

const Details = ({ id, email = { scope: 'account' }, isEdit = false }) => {
  const emailTitle = useInput(email.name || '');
  const isNewEmail = id === 'new';
  const isLive = useBoolean(email.live || isNewEmail);
  const saveDisabled = !emailTitle.value;
  const [conditions, setConditions] = React.useState();
  const [content, setContent] = React.useState();
  const [people, setPeople] = React.useState({ from: null, to: null });
  const [scope, setScope] = React.useState(email.scope);
  const [score, setScore] = React.useState();
  const [title, setTitle] = React.useState();

  const SaveButton = () =>
    isEdit ? (
      <Button
        disabled={saveDisabled}
        key="save"
        onClick={() => save()}
        text={isNewEmail ? 'Save and exit' : 'Save changes'}
        varienty="primary"
      />
    ) : (
      <Link to={`/emails/${id}/edit`}>
        <Button key="edit" varienty="outline" text="Edit email" />
      </Link>
    );

  const pageTitleBadge = () => {
    if (isNewEmail) {
      return { text: 'Draft', type: 'inverted' };
    }
    return isLive.value
      ? { text: 'Live', type: 'active' }
      : { text: 'Paused', type: 'inactive' };
  };

  const stepProgress = {
    userAccount: useBoolean(!isNewEmail),
    conditions: useBoolean(!isNewEmail),
    senderRecipient: useBoolean(!isNewEmail),
    content: useBoolean(!isNewEmail)
  };

  const sidebarItems = STEPS.map(step => ({
    ...step,
    done: stepProgress[step.key].value
  }));

  const ReturnButton = () =>
    isEdit ? (
      <Link to={isNewEmail ? '/emails' : `/emails/${id}`}>
        <Button key="cancel" text="Cancel" varienty="normal" />
      </Link>
    ) : (
      <Link to="/emails">
        <Button key="back" varienty="normal" text="Back" />
      </Link>
    );

  const LiveButton = () =>
    !isLive.value ? (
      <Button
        icon={faPlayCircle}
        iconColor="#ffffff"
        key="live"
        onClick={() => {}}
        text="Set Live"
        varienty="second"
      />
    ) : (
      <Button
        icon={faPauseCircle}
        iconColor="color: #0000008a"
        key="pause"
        onClick={() => {}}
        text="Pause"
        varienty="outline"
      />
    );

  const MoreActionsButton = () => {
    const moreActions = [
      {
        id: 'act_1',
        label: 'Delete',
        key: 'delete-action',
        onPress: () => deleteEmail(id)
      }
    ];

    return <DropdownButton key="more" label="More" options={moreActions} />;
  };

  const onChangeScope = value => {
    const scopeValue = value === 'account' ? 'group' : value;
    setScope(scopeValue);
  };

  const updatePeople = scope => ({ value }) => {
    setPeople({ ...people, [scope]: value });
  };

  const updateScore = ({ value }) => setScore(value);

  return (
    <>
      <PageHeader
        actions={[
          <ReturnButton key="return-button" />,
          !isNewEmail && <MoreActionsButton key="more-actions-button" />,
          !isNewEmail && !isEdit && <LiveButton key="live-button" />,
          <SaveButton key="save-button" />
        ]}
        title={
          <PageTitle
            placeholder="Name your email"
            badges={[pageTitleBadge()]}
            editable
            {...emailTitle.valueBind}
          />
        }
      />
      <Container>
        <SidebarContainer>
          <Sidebar items={sidebarItems} />
        </SidebarContainer>
        <Steps>
          <UserAccount
            stepProgress={stepProgress.userAccount}
            isEdit={isEdit}
            onChangeScope={onChangeScope}
          />
          <Conditions
            isEdit={isEdit}
            onUpdate={setConditions}
            onUpdateScore={updateScore}
            progress={false}
            scope={scope}
          />
          <EmailSenderRecipient
            isEdit={isEdit}
            onUpdate={updatePeople}
            to={scope !== 'user'}
          />
          <Content
            isEdit={isEdit}
            onUpdateContent={setContent}
            onUpdateTitle={setTitle}
            progress={stepProgress.content}
          />
        </Steps>
      </Container>
    </>
  );
};

const stores = {
  scoresStore: 'scoresStore'
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      margin: '30px'
    }}
    {...props}
  />
);

const SidebarContainer = props => (
  <div
    css={{
      flex: 1,
      paddingRight: '30px'
    }}
    {...props}
  />
);

const Steps = props => <div css={{ flex: 3 }} {...props} />;

export default injectStores(stores)(Details);
