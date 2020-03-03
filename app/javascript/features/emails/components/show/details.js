import React, { useState } from 'react';
import { useInput, useBoolean } from 'react-hanger';
import { Link } from 'react-router-dom';

import Button from 'components/button_with_icon';
import Conditions from './conditions';
import Content from './content';
import DropdownButton from '../index/button';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import SenderRecipient from './sender_recipient';
import Sidebar from 'features/alerts/components/show/sidebar';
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

const Details = ({ id, email = { scope: 'user' }, isEdit = false }) => {
  const [scope, setScope] = useState(null);
  const emailTitle = useInput(email.name || '');
  const isNewEmail = id === 'new';
  const isLive = useBoolean(email.live || isNewEmail);
  const saveDisabled = !emailTitle.value;

  const SaveButton = () =>
    isEdit ? (
      <Button
        key="save"
        children={isNewEmail ? 'Save and exit' : 'Save changes'}
        varienty="primary"
        disabled={saveDisabled}
        onClick={() => save()}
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
        key="live"
        varienty="second"
        icon={faPlayCircle}
        iconColor="#ffffff"
        text="Set Live"
        onClick={() => {}}
      />
    ) : (
      <Button
        key="pause"
        varienty="outline"
        icon={faPauseCircle}
        iconColor="color: #0000008a"
        text="Pause"
        onClick={() => {}}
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
            stepProgress={stepProgress.conditions}
            isEdit={isEdit}
            scope={scope}
          />
          <SenderRecipient
            stepProgress={stepProgress.senderRecipient}
            isEdit={isEdit}
            scope={scope}
          />
          <Content stepProgress={stepProgress.content} isEdit={isEdit} />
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
