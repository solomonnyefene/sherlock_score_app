import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import lookup from 'decorators/lookup';
import styles from './tabs.module.scss';
import cx from 'classnames';
import moment from 'moment';
import InviteTeamMemberModal from 'modals/invite_team_member_modal';
import api from 'api';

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
          render: ({ role, id, type }) => ({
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

@lookup({
  id: 'team',
  loader: 'Loading...',
  path: ({ account }) => `/accounts/${account.id}/accounts_users`
})
class TeamTab extends Component {
  static propTypes = {
    account: PropTypes.object.isRequired,
    accountsUsers: PropTypes.array.isRequired
  };

  static contextTypes = {
    user: PropTypes.object.isRequired
  };

  state = {
    showModal: false
  };

  _showModal = () => {
    this.setState({ showModal: true });
  };

  _hideModal() {
    this.setState({ showModal: false });
  }

  _renderModal = () => {
    return (
      <InviteTeamMemberModal
        onClose={() => this._hideModal()}
        onSubmit={(cardToken, coupon) => this._handleInvite()}
      />
    );
  };

  _updateRole = (user_id, role) => {
    const {
      account,
      team: { refetch, data: teamData }
    } = this.props;
    const owners = teamData.accountsUsers.filter(au => au.role === 'Owner');

    // Don't allow the only owner to be dropped.
    if (role === 'member' && owners.length < 2) {
      alert('Cannot remove the only owner on this account.');
      return;
    }

    // Send the request.
    api
      .put(`/accounts/${account.id}/accounts_users`, {
        role,
        user_id
      })
      .then(() => window.location.reload())
      .catch(err => {
        console.error(err);
        alert("There was an error updating the user's role.");
      });
  };

  _deleteMember = (userId, role) => {
    const {
      account,
      team: { refetch, data: teamData }
    } = this.props;
    const owners = teamData.accountsUsers.filter(au => au.role === 'Owner');

    // Don't allow the only owner to be dropped.
    if (role === 'Owner' && owners.length < 2) {
      alert('Cannot remove the only owner on this account.');
      return;
    }

    // Send the request.
    api
      .delete(`/accounts/${account.id}/accounts_users?user_id=${userId}`)
      .then(() => window.location.reload())
      .catch(err => {
        console.error(err);
        alert("There was an error updating the user's role.");
      });
  };

  render() {
    const { showModal } = this.state;
    const { accountsUsers = [] } = this.props.team.data;
    const { user } = this.context;
    const showActions = user.role === 'owner';

    return (
      <div className={cx(styles.container, styles.noPadding)}>
        <h2 style={{ marginLeft: '20px' }} className={styles.header}>
          Members
          <span className={styles.inviteContainer}>
            <a className={styles.inviteButton} onClick={this._showModal}>
              Invite Members
            </a>
          </span>
        </h2>
        <Table
          columns={COLUMNS({
            showActions,
            update: this._updateRole,
            destroy: this._deleteMember
          })}
          data={accountsUsers}
        />
        {showModal && (
          <InviteTeamMemberModal
            accountId={this.props.account.id}
            refetch={this.props.team.refetch}
            onClose={() => this._hideModal()}
          />
        )}
      </div>
    );
  }
}

export default TeamTab;
