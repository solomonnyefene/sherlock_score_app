import PropTypes from 'prop-types';
import React from 'react';
import BaseModal from './base_modal';
import TextInput from '../components/core/text_input';
import Button from '../components/button_with_icon';
import Body from '../components/body';
import api from '../api';
import { AccountContext } from '../lib/context';
import { track } from '../util/track';

const InviteTeamMemberModal = (props) => {
  const [loading, setLoading] = React.useState(false);
  const [emails, setEmails] = React.useState(['']);
  const {
    limits: { seats: { count, limited } = {} } = { seats: {} },
  } = React.useContext(AccountContext);

  const handleInvite = () => {
    if (loading || isDisabled()) return;

    setLoading(true);
    track('Team member added');

    api
      .post(`/accounts/${props.accountId}/accounts_users`, {
        emails,
      })
      .then((r) => {
        setLoading(false);
        props.refetch();
        props.onClose();
      });
  };

  const onEmailChange = (i, e) => {
    let newEmails = [...emails];
    newEmails[i] = e;

    setEmails(newEmails);
  };

  const onRemove = (i) => {
    if (emails.length === 1) return;

    setEmails([...emails.slice(0, i), ...emails.slice(i + 1)]);
  };

  const onAnotherOne = () => {
    if (isDisabled()) {
      return;
    }
    setEmails((prevState) => [...prevState, '']);
  };

  const isDisabled = () => {
    if (!emails.length || emails.some((e) => !e || e === '')) {
      return true;
    }

    return false;
  };

  const { onClose } = props;

  return (
    <BaseModal>
      <div>
        <BackScreen onClick={onClose} />
        <Modal>
          <CloseModal onClick={onClose}>
            <i className="fas fa-times" />
          </CloseModal>
          <div>
            <Header>
              <h3>Invite Members</h3>
            </Header>
            <Content>
              {limited && <Overage count={emails.length} seatCount={count} />}
              {emails.map((email, i) => (
                <EmailRow key={i}>
                  <EmailInput
                    disabled={loading}
                    hint="Enter email"
                    onChange={(e) => onEmailChange(i, e)}
                    value={email}
                  />
                  <CloseButton onClick={() => onRemove(i)}>
                    <CloseIcon />
                  </CloseButton>
                </EmailRow>
              ))}
              <Add disabled={loading || isDisabled()} onClick={onAnotherOne}>
                + another email
              </Add>
            </Content>
            <Button
              disabled={loading || isDisabled()}
              variant="primary"
              onClick={handleInvite}
              css={{ margin: 20 }}
            >
              {loading ? 'Inviting...' : 'Send invitations'}
            </Button>
          </div>
        </Modal>
      </div>
    </BaseModal>
  );
};

InviteTeamMemberModal.propTypes = {
  onClose: PropTypes.func.isRequired,
};

const BackScreen = (props) => (
  <div
    css={{
      background: 'rgba(0, 0, 0, 0.5)',
      bottom: '0',
      left: '0',
      paddingBottom: 30,
      position: 'fixed',
      right: '0',
      top: '0',
      zIndex: '999',
    }}
    {...props}
  />
);

const Modal = (props) => (
  <div
    css={{
      backgroundColor: 'white',
      border: '1px solid #dddddd',
      borderRadius: 4,
      display: 'block',
      left: '50%',
      margin: '0 auto',
      marginTop: 30,
      maxHeight: '600px',
      overflow: 'auto',
      paddingBottom: 30,
      position: 'fixed',
      top: '40%',
      transform: 'translate(-50%, -50%)',
      width: 600,
      zIndex: 1000,
    }}
    {...props}
  />
);

const CloseModal = (props) => (
  <button
    css={{
      background: 'transparent',
      border: 'none',
      color: '#dddddd',
      cursor: 'pointer',
      fontSize: 16,
      position: 'absolute',
      right: 15,
      top: 20,
    }}
    {...props}
  />
);

const Header = (props) => (
  <div
    css={{ padding: '20px 25px', borderBottom: '1px solid #ccc', fontSize: 20 }}
    {...props}
  />
);

const Content = (props) => <div css={{ padding: '30px 25px' }} {...props} />;

const EmailRow = (props) => (
  <p
    css={{
      alignItems: 'center',
      display: 'flex',
      flexDirection: 'row',
      padding: '4px 0',
    }}
    {...props}
  />
);

const EmailInput = (props) => (
  <TextInput
    css={{
      border: '1px solid #cccccc',
      borderRadius: 4,
      fontSize: 18,
      padding: 7,
      position: 'relative',
      transition: 'all 200ms ease-in-out',
      WebkitTransition: 'all 200ms ease-in-out',
      width: 280,
    }}
    {...props}
  />
);

const CloseButton = (props) => (
  <button
    css={{
      background: 'transparent',
      border: 'none',
      color: 'black',
      cursor: 'pointer',
    }}
    {...props}
  />
);

const Add = ({ disabled, ...props }) => (
  <a
    css={{
      color: '#4a90e1',
      cursor: disabled ? 'not-allowed' : 'pointer',
      display: 'inline-block',
      marginTop: 20,
      marginTop: 8,
      textDecoration: 'none',
    }}
    {...props}
  />
);

const CloseIcon = () => (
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
);

const Overage = ({ count, seatCount }) => (
  <Body>
    Your plan has {seatCount} seats included. Adding the following users will
    require {count} additional seat
    {count > 1 && 's'} at <strong>$35/mo/seat</strong>, totaling ${count * 35}
    /mo extra. The extra amount will be pro-rated onto your current invoice.
  </Body>
);

export default InviteTeamMemberModal;
