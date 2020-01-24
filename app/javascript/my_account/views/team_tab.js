import React, { useState, useContext, useEffect } from 'react';
import moment from 'moment';

import Header from '../components/header';
import Table from 'components/table/simple';
import InviteTeamMemberModal from 'modals/invite_team_member_modal';
import api from 'api';
import to from 'util/to';
import { UserContext } from 'lib/context';

const COLUMNS = ({ showActions, update, destroy }) => [
  {
    id: 'identity',
    name: 'Name',
    type: 'normal',
    render: ({ email }) => email
  },
  {
    id: 'status',
    name: 'Status',
    type: 'normal',
    render: ({ role }) => role
  },
  {
    id: 'last_login',
    name: 'Last Login',
    render: ({
      last_sign_in_at,
      invitation_created_at,
      invitation_accepted_at
    }) => {
      if (invitation_created_at && !invitation_accepted_at) {
        return <i>Invitation pending</i>;
      } else {
        return moment(new Date(last_sign_in_at)).format('MM/DD/YYYY');
      }
    }
  },
  ...(showActions
    ? [
        {
          id: 'actions',
          name: 'Actions',
          type: 'actions',
          render: ({ role, id }) => ({
            actions: [
              {
                value: 'revoke_team',
                text: 'Remove from team',
                onChange: () => destroy(id, role)
              },
              {
                value: 'revoke_admin',
                text: role === 'Owner' ? 'Remove as owner' : 'Make owner',
                onChange: () =>
                  role === 'Owner' ? update(id, 'member') : update(id, 'owner')
              }
            ],
            rowData: { id }
          })
        }
      ]
    : [])
];

const TeamTab = ({ account }) => {
  const [accountsUsers, setAccountsUsers] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const user = useContext(UserContext);

  useEffect(() => {
    const fetchData = async () => {
      const response = await api.get(`/accounts/${account.id}/accounts_users`);

      setAccountsUsers([...response.accounts_users]);
    };

    fetchData();
  }, [account.id]);

  const deleteMember = async (userId, role) => {
    const owners = accountsUsers.filter(account => account.role === 'owner');

    if (role === 'owner' && owners.length === 1) {
      return alert('Cannot remove the only owner on this account.');
    }

    const [, err] = await to(
      api.delete(`/accounts/${account.id}/accounts_users?user_id=${userId}`)
    );

    if (err) {
      console.error(err);
      return alert("There was an error updating the user's role.");
    }
    window.location.reload();
  };

  const updateRole = async (user_id, role) => {
    const owners = accountsUsers.filter(({ role }) => role === 'owner');

    if (role === 'member' && owners.length === 1) {
      return alert('Cannot remove the only owner on this account.');
    }

    const [, err] = await to(
      api.put(`/accounts/${account.id}/accounts_users`, {
        role,
        user_id
      })
    );

    if (err) {
      console.error(err);
      return alert("There was an error updating the user's role.");
    }
    window.location.reload();
  };

  const showActions = user.role === 'owner';

  return (
    <>
      <Header />
      <Container>
        <Heading>
          Members
          <InviteContainer>
            <InviteButton onClick={() => setShowModal(true)}>
              Invite Members
            </InviteButton>
          </InviteContainer>
        </Heading>
        {accountsUsers ? (
          <Table
            columns={COLUMNS({
              showActions,
              update: updateRole,
              destroy: deleteMember
            })}
            data={accountsUsers}
          />
        ) : (
          'Loading...'
        )}
        {showModal && (
          <InviteTeamMemberModal
            accountId={account.id}
            refetch={accountsUsers.refetch}
            onClose={() => setShowModal(false)}
          />
        )}
      </Container>
    </>
  );
};

const Heading = props => (
  <h2
    css={{
      margin: '20px 0',
      fontSize: '1.2em',
      marginLeft: '20px'
    }}
    {...props}
  />
);

const Container = props => (
  <div
    css={{
      background: '#ffffff',
      border: '1px solid #dddddd',
      borderRadius: '5px',
      margin: '25px',
      padding: 0
    }}
    {...props}
  />
);

const InviteButton = props => (
  <a
    css={{
      marginRight: '20px',
      padding: '8px 15px',
      borderColor: '#39C99C',
      backgroundColor: '#39C99C',
      color: '#ffffff',
      fontSize: '16px',
      cursor: 'pointer',
      borderRadius: '5px'
    }}
    {...props}
  />
);

const InviteContainer = props => (
  <span
    css={{
      float: 'right'
    }}
    {...props}
  />
);

export default TeamTab;
