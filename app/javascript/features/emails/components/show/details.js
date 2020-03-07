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

const Details = ({
  email = { scope: 'account' },
  id,
  isEdit = false,
  isNew = false
}) => {
  const emailTitle = useInput(email.name || '');
  const isLive = useBoolean(email.live || isNew);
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
        text={isNew ? 'Save and exit' : 'Save changes'}
        varienty="primary"
      />
    ) : (
      <Link to={`/emails/${id}/edit`}>
        <Button key="edit" varienty="outline" text="Edit email" />
      </Link>
    );

  const pageTitleBadge = () => {
    if (isNew) {
      return { text: 'Draft', type: 'inverted' };
    }
    return isLive.value
      ? { text: 'Live', type: 'active' }
      : { text: 'Paused', type: 'inactive' };
  };

  const stepProgress = {
    userAccount: useBoolean(!isNew),
    conditions: useBoolean(!isNew),
    senderRecipient: useBoolean(!isNew),
    content: useBoolean(!isNew)
  };

  const sidebarItems = STEPS.map(step => ({
    ...step,
    done: stepProgress[step.key].value
  }));

  const LiveButton = () =>
    !isLive.value ? (
      <Button
        icon="play-circle"
        iconColor="#ffffff"
        key="live"
        onClick={() => {}}
        text="Set Live"
        varienty="second"
      />
    ) : (
      <Button
        icon="pause-circle"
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
          <ReturnButton
            id={id}
            isEdit={isEdit}
            isNew={isNew}
            key="return-button"
          />,
          !isNew && <MoreActionsButton key="more-actions-button" />,
          !isNew && !isEdit && <LiveButton key="live-button" />,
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

const ReturnButton = ({ id, isEdit, isNew }) =>
  isEdit ? (
    <Link to={isNew ? '/emails' : `/emails/${id}`}>
      <Button text="Cancel" varienty="normal" />
    </Link>
  ) : (
    <Link to="/emails">
      <Button text="Back" varienty="normal" />
    </Link>
  );

export default ({ history, id, location }) => {
  const deleteEmail = async id => {
    history.push('/emails');
  };

  const saveEmail = async (newEmail, redirect = true) => {
    history.push('/emails');
  };

  return (
    <Details
      deleteEmail={deleteEmail}
      id={id}
      isEdit={id === 'new' || location.pathname.match(/edit/)}
      isNew={id === 'new'}
      saveEmail={saveEmail}
    />
  );
};
