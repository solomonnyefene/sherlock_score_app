import PropTypes from 'prop-types';
import React, { Component } from 'react';
import BaseModal from './base_modal';
import modalStyles from './modal.module.scss';
import TextInput from 'components/core/text_input';
import styles from './invite_team_member_modal.module.scss';
import Button from 'components/button';
import api from 'api';

class InviteTeamMemberModal extends Component {
  static propTypes = {
    onClose: PropTypes.func.isRequired,
    onSubmit: PropTypes.func.isRequired
  };

  state = {
    emails: [''],
    loading: false
  };

  handleInvite = () => {
    // Set state
    this.setState({ loading: true });
    analytics.track('Team member added');
    // Send Post
    api
      .post(`/accounts/${this.props.accountId}/accounts_users`, {
        emails: this.state.emails
      })
      .then(r => {
        this.setState({ loading: false });
        this.props.refetch();
        this.props.onClose();
      });
    // Close
  };

  onEmailChange = (i, e) => {
    this.setState(prevState => {
      prevState.emails[i] = e;
      return prevState;
    });
  };

  onRemove(i) {
    this.setState(prevState => {
      prevState.emails.splice(i, 1);
      return prevState;
    });
  }

  onAnotherOne = () => {
    if (this.isDisabled()) {
      return;
    }
    this.setState(prevState => ({ emails: [...prevState.emails, ''] }));
  };

  isDisabled = () => {
    const { emails } = this.state;
    if (!emails.length || emails.filter(e => !e || e === '').length > 0) {
      return true;
    }

    return false;
  };

  render() {
    const { emails, loading } = this.state;
    const { onClose } = this.props;

    return (
      <BaseModal>
        <div>
          <div onClick={onClose} className={modalStyles.screen} />
          <div className={modalStyles.modal}>
            <button onClick={onClose} className={modalStyles.close}>
              <i className="fas fa-times" />
            </button>
            <div className={styles.container}>
              <h3 className={styles.header}>Invite Members</h3>
              <hr />
              {emails.map((email, i) => (
                <p className={styles.emailRow}>
                  <TextInput
                    disabled={loading}
                    hint="Enter email"
                    onChange={e => this.onEmailChange(i, e)}
                    value={email}
                    className={styles.emailInput}
                  />
                  <a onClick={() => this.onRemove(i)}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="#000000"
                      height="24"
                      viewBox="0 0 24 24"
                      width="24"
                    >
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                      <path d="M0 0h24v24H0z" fill="none" />
                    </svg>
                  </a>
                </p>
              ))}
              <p className={styles.add}>
                <a disabled={loading} onClick={this.onAnotherOne}>
                  + Another email
                </a>
              </p>
              <a
                className={styles.inviteButton}
                disabled={loading || this.isDisabled()}
                onClick={this.handleInvite}
              >
                {loading ? 'Inviting...' : 'Invite'}
              </a>
            </div>
          </div>
        </div>
      </BaseModal>
    );
  }
}

export default InviteTeamMemberModal;
