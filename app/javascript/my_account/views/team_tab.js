import React, { useState, useContext, useEffect, useCallback } from 'react';

import Button from '../../components/button_with_icon';
import Dialog from '../components/dialog';
import Header from '../components/header';
import InviteTeamMemberModal from 'modals/invite_team_member_modal';
import EditUserModal from 'modals/edit_user_modal';

import Notice from 'components/core/notice';
import Select from 'components/select';
import SelectButton from 'features/emails/components/index/button';
import Table from 'components/new_table';
import api from 'api';
import to from 'util/to';
import { UserContext } from '../../lib/context';
import { useRole } from 'lib/hooks/useRole';
import { lastActive } from 'util/format';
import Modal from 'react-modal';

import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
// import styles from './segment.module.scss';
import Input from 'components/input';


const OPTIONS = [
  { children: 'Make manager', to: '/my-account' },
  { children: 'Make admin', to: '/my-account' },
  { children: 'Remove from team', to: '/my-account' },
];

// Public: A component that provides a select to show the options
//         to manage the team members. Check the ACL permissions to
//         hide the select component.
//
// label - A string that represents the original row value to be
//         wrapped by the select component.
//
// Returns <React.Node />
const StatusSelect = ({ label }) => {
  const user = React.useContext(UserContext);
  const { checkPermission } = useRole();
  const hasPermissions = checkPermission('team:update');
  const children = label;

  return hasPermissions && user.features.acl ? (
    <Select
      actions={OPTIONS}
      dropdownArrowColor="#4d556a"
      dropdownLabel={label}
      key="Score Profiles"
    />
  ) : (
    children
  );
};

const COLUMNS = ({ show, setShow, showActions, update, destroy, user, setUserToEdit}) => [
  {
    id: 'name',
    name: 'Name',
    type: 'normal',
    accessor: (row) => row.name || '-',
  },
  {
    id: 'email',
    name: 'Email',
    type: 'normal',
    accessor: (row) => row.email,
  },
  {
    id: 'role',
    name: 'Status',
    type: 'normal',
    accessor: (row) => {
      return row.role == 'Member' ? 'Team Member' : row.role;
    },
    // render: ({ value }) => <StatusSelect label={value} />,
  },
  {
    id: 'last_sign_in_at',
    name: 'Last Login',
    accessor: (row) => row.last_sign_in_at,
    render: ({
      row: { last_sign_in_at, invitation_created_at, invitation_accepted_at },
    }) => {
      if (invitation_created_at && !invitation_accepted_at) {
        return <i>Invitation pending</i>;
      } else {
        return lastActive(last_sign_in_at);
      }
    },
  },
  ...(showActions
    ? [
        {
          id: 'actions',
          name: '',
          render: ({
            row: {
              _original: { id, role, name, email },
            },
          }) => {
            if (user.role == 'owner' && id == user.id) {
              return null;
            } else {
              return (
                <ButtonWrapper onClick={() => setShow(true)}>
                  <SelectButton
                    label="More"
                    options={
                      show && getOptions(id, role, email, name, update, destroy, setUserToEdit)
                    }
                  />
                </ButtonWrapper>
              );
            }
          },
        },
      ]
    : []),
];

const MESSAGES = {
  addOwner: 'has been made an owner',
  addManager: 'has been made a manager',
  addMember: 'has been made a member',
  removedOwner: 'has been removed as owner',
  removedTeam: 'has been removed from team',
  editUser: 'User name succussfully updated',
  invitationSent: 'Team member invatation successfully sent',
};

const getOptions = (id, role, email, name, update, destroy, setUserToEdit) => {
  var options = [];
  const user = React.useContext(UserContext);
  if (user.role != 'owner' && role === 'Owner') {
    return options;
  }

  if (role !== 'Owner' && user.role == 'owner') {
    options.push({
      id: 'act_1',
      label: 'Make Owner',
      key: 'update-action-owner',
      onPress: () => update(id, 'owner', email),
    });
  }
  if (role !== 'Manager') {
    options.push({
      id: 'act_2',
      label: 'Make Manager',
      key: 'update-action-manager',
      onPress: () => update(id, 'manager', email),
    });
  }

  if (role !== 'Member') {
    options.push({
      id: 'act_3',
      label: 'Make Team Member',
      key: 'update-action-member',
      onPress: () => update(id, 'member', email),
    });
  }

  options.push({
    id: 'act_4',
    label: 'Remove from team',
    key: 'delete-action',
    onPress: () => destroy(id, role, email),
  });

  options.push({
    id: 'act_5',
    label: 'Edit User',
    key: 'edit-user',
    onPress: () => setUserToEdit({id:id, email:email, name: name}),
  });

  return options;
};

const TeamTab = ({ account }) => {
  const [accountsUsers, setAccountsUsers] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [userToRemove, setUserToRemove] = useState({});
  const [message, setMessage] = useState('');
  const user = useContext(UserContext);
  const [show, setShow] = useState(true);
  const [userToEdit,  setUserToEdit] = useState(null);

  const fetchData = useCallback(async () => {
    const response = await api.get(`/accounts/${account.id}/accounts_users`);

    setAccountsUsers([...response.accounts_users]);
  }, [account.id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    window.onclick = (e) => {
      const target = e.target.tagName;
      if (target !== 'SPAN' && target !== 'I') {
        setShow(false);
      }
      setShow(true);
    };
    setShow(true);
  }, [show]);

  const displayMessage = (message, email = '') => {
    setMessage(`${email} ${message}`);
  };

  const deleteMember = async () => {
    const { userId, role, email } = userToRemove;
    const owners = accountsUsers.filter((account) => account.role === 'owner');

    if (role === 'owner' && owners.length === 1) {
      handleCloseConfirmModal();
      return alert('Cannot remove the only owner on this account.');
    }

    const [, err] = await to(
      api.delete(`/accounts/${account.id}/accounts_users?user_id=${userId}`)
    );

    if (err) {
      console.error(err);
      setUserToRemove({});
      return alert("There was an error updating the user's role.");
    }

    handleCloseConfirmModal();
    displayMessage(MESSAGES.removedTeam, email);
    fetchData();
  };

  const updateRole = async (user_id, role, userEmail) => {
    const owners = accountsUsers.filter(({ role }) => role === 'owner');

    if (role === 'member' && owners.length === 1) {
      return alert('Cannot remove the only owner on this account.');
    }

    const [, err] = await to(
      api.put(`/accounts/${account.id}/accounts_users`, {
        role,
        user_id,
      })
    );

    if (err) {
      console.error(err);
      return alert("There was an error updating the user's role.");
    }
    var message = '';
    if (role === 'owner') {
      message = MESSAGES.addOwner;
    } else if (role === 'manager') {
      message = MESSAGES.addManager;
    } else if (role === 'member') {
      message = MESSAGES.addMember;
    } else {
      message = MESSAGES.removedOwner;
    }

    displayMessage(message, userEmail);
    fetchData();
  };

  const openConfirmModal = (userId, role, email) => {
    setUserToRemove({ userId, role, email });
    setShowConfirmModal(true);
  };

  const handleCloseConfirmModal = () => {
    setUserToRemove({});
    setShowConfirmModal(false);
  };

  const handleRefetch = (action) => {
    if(action){
      displayMessage(MESSAGES.editUser);
    }else{
      displayMessage(MESSAGES.invitationSent);
    };
    fetchData();
  };

  const showActions = user.role === 'owner' || user.role === 'manager';
  return (
    <>
      <Header />
      {message && (
        <Notice
          type="success"
          message={message}
          onClose={() => setMessage('')}
        />
      )}

      <Container>
        <HeaderContainer>
          <Heading>Members</Heading>
          <Button
            variant="primary"
            onClick={() => setShowModal(true)}
            css={{ margin: 20 }}
          >
            Invite Members
          </Button>
        </HeaderContainer>
        {accountsUsers ? (
          <Table
            getTableProps={() => ({
              style: { overflow: 'visible' },
            })}
            allowOverflow={true}
            data={accountsUsers}
            columns={COLUMNS({
              show: show,
              showActions,
              setShow: setShow,
              setUserToEdit: setUserToEdit,
              update: updateRole,
              destroy: openConfirmModal,
              user,
            })}
            pageSize={accountsUsers.length}
            showPagination={false}
            sortable={false}
            loading={false}
          />
        ) : (
          'Loading...'
        )}
        {showModal && (
          <InviteTeamMemberModal
            accountId={account.id}
            refetch={handleRefetch}
            onClose={() => setShowModal(false)}
          />
        )}
        {userToEdit !== null && (
          <EditUserModal
            accountId={account.id}
            user={userToEdit}
            refetch={()=>handleRefetch('editUser')}
            onClose={() => setUserToEdit(null)}
          />
        )}
        {showConfirmModal && (
          <Dialog
            email={userToRemove.email || ''}
            onConfirm={deleteMember}
            onClose={handleCloseConfirmModal}
          />
        )}
      </Container>
    </>
  );
};

const Heading = (props) => (
  <h2
    css={{
      margin: '20px 0',
      fontSize: '1.2em',
      marginLeft: '20px',
    }}
    {...props}
  />
);

const Container = (props) => (
  <div
    css={{
      background: '#ffffff',
      border: '1px solid #dddddd',
      borderRadius: '5px',
      margin: '25px',
      padding: 0,
    }}
    {...props}
  />
);

const HeaderContainer = (props) => (
  <div
    css={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}
    {...props}
  />
);

const ButtonWrapper = (props) => (
  <div
    css={{
      display: 'flex',
      justifyContent: 'flex-end',
      marginRight: 20,
      overflow: 'visible',
    }}
    {...props}
  />
);

export default TeamTab;
