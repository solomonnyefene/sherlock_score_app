import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import lookup from 'decorators/lookup';
import styles from './tabs.scss';
import cx from 'classnames'
import moment from 'moment'
import InviteTeamMemberModal from 'modals/invite_team_member_modal'
import { post } from 'util/request_helpers'

const ACTIONS = [
  { value: 'revoke_team', text: 'Remove from team', onChange: () => {} },
  { value: 'revoke_admin', text: 'Remove as admin', onChange: () => {} }
];

const COLUMNS = [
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
    render: ({ invitation_created_at, invitation_accepted_at }) => {
      if (invitation_created_at && !invitation_accepted_at) {
        return "Invitation pending"
      } else {
        return "Admin"
      }
    }
  },
  {
    id: 'last_login',
    name: 'Last Login',
    render: ({ last_sign_in_at, invitation_created_at, invitation_accepted_at }) => {
      if (invitation_created_at && !invitation_accepted_at) {
        return '-'
      } else {
        return moment(new Date(last_sign_in_at)).format('MM/DD/YYYY')
      }
    }
  },
];

@lookup({
  id: "team",
  loader: 'Loading...',
  path: ({ account }) => `/accounts/${account.id}/accounts_users`
})
class TeamTab extends Component {
  static propTypes = {
    account: PropTypes.object.isRequired,
    accountsUsers: PropTypes.array.isRequired
  };

  state = {
    showModal: false
  }

  _showModal = () => {
    this.setState({ showModal: true });
  }

  _hideModal () {
    this.setState({ showModal: false });
  }

  _renderModal = () =>  {
    return (
      <InviteTeamMemberModal
        onClose={() => this._hideModal()}
        onSubmit={(cardToken, coupon) => this._handleInvite()}
      />
    );
  }

  render () {
    const { showModal } = this.state
    const { accountsUsers = [] } = this.props.team.data;

    return(
      <div className={ cx(styles.container, styles.noPadding) }>
        <h2 style={{ marginLeft: '20px' }} className={styles.header}>Members</h2>
        <div className={styles.inviteContainer}>
          <a
            className={styles.inviteButton}
            onClick={this._showModal}>
            Invite Members
          </a>
        </div>
        <Table columns={COLUMNS} data={accountsUsers}/>
        { showModal && <InviteTeamMemberModal
            accountId={this.props.account.id}
            refetch={this.props.team.refetch}
            onClose={() => this._hideModal()} />}
      </div>
    )
  }
}

export default TeamTab;
