import React from 'react';
import { useInput, useBoolean } from 'react-hanger';

import { injectStores } from 'lib/stores';
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import Sidebar from 'features/alerts/components/show/sidebar';

const STEPS = [
  {
    key: 'user_account',
    name: 'User or account'
  },
  {
    key: 'conditions',
    name: 'Entry conditions'
  },
  {
    key: 'sender_recipient',
    name: 'Sender and Recipient'
  },
  {
    key: 'timing_content',
    name: 'Timing and content'
  }
];

const Details = ({
  id,
  email = { scope: 'user' },
  isEdit = false,
  history
}) => {
  const emailTitle = useInput(email.name || '');
  const isNewEmail = id === 'new';
  const isLive = useBoolean(email.live || isNewEmail);
  const saveDisabled = !emailTitle.value;

  const onClickEditButton = () => {
    history.push(`/emails/${id}/edit`);
  };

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
      <Button
        key="edit"
        varienty="outline"
        text="Edit email"
        onClick={onClickEditButton}
      />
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
    user_account: useBoolean(!isNewEmail),
    conditions: useBoolean(!isNewEmail),
    sender_recipient: useBoolean(!isNewEmail),
    timing_content: useBoolean(!isNewEmail)
  };

  const sidebarItems = STEPS.map(step => ({
    ...step,
    done: stepProgress[step.key].value
  }));

  return (
    <>
      <PageHeader
        actions={[<SaveButton key="save-button" />]}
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
        <Steps></Steps>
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
