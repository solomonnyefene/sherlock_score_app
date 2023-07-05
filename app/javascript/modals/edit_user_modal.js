import PropTypes from 'prop-types';
import React from 'react';
import BaseModal from './base_modal';
import TextInput from '../components/core/text_input';
import Button from '../components/button_with_icon';
import Body from '../components/body';
import api from '../api';
import { AccountContext } from '../lib/context';
import Subheading from '../components/subheading';
import { track } from '../util/track';
import Notice from '../components/core/notice';
import { Section, SectionTitle } from '../features/actions/components/show/step';

const EditUserModal = (props) => {
  const [loading, setLoading] = React.useState(false);
  const [name, setName] = React.useState(null);
  const [error, setError] = React.useState(false);

  const { limits: { seats: { count, limited } = {} } = { seats: {} } } =
    React.useContext(AccountContext);
  
 
  const update = (page) =>
  api.put(`/accounts/${props.accountId}/accounts_users/${user.id}`,
  {
    name: name,
     user_id: user.id,
  }
  );

  const handleEdit = () => {
    setLoading(true);
    track('Team member name updated');

    const promise = Promise.resolve(update());
    setLoading(true)

    promise.then((res) => {
      setLoading(false);
      props.refetch();
      props.onClose();
    });
    promise.catch((err) => {
     setError(true);
     setLoading(false)
    });
      
  };

  const onEmailChange = (e) => {
    setEmail(e);
  };

  const onNameChange = (e) => {
    setName(e);
  };

  const isDisabled = () => {
    if (name === null) {
      return true;
    }

    return false;
  };

  const { onClose, user } = props;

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
              <h3>Edit User</h3>
            </Header>
            {error && <Notice type="error" message='Failed to update user name' />}
            <Content>
              <Section>
               <Subheading>Email</Subheading>
                <EmailInput
                  disabled={true}
                  onChange={(e) => onEmailChange(e)}
                  value={user.email}
                />
              </Section>

              <Section>
                <Subheading>Name</Subheading>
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
                  disabled={isDisabled}
                  onChange={(e) => onNameChange(e)}
                  value={name || user.name}
                  {...props}
                />
              </Section>
            </Content>
            <Button
              disabled={isDisabled()}
              variant="primary"
              onClick={handleEdit}
              css={{ margin: 20, display: 'inline-block' }}
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>

            <Button
              onClick={onClose}
              css={{ margin: 20, display: 'inline-block' }}
            >
              Cancel
            </Button>
          </div>
        </Modal>
      </div>
    </BaseModal>
  );
};

EditUserModal.propTypes = {
  onClose: PropTypes.func.isRequired,
};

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
      opacity: 0.5,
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

export default EditUserModal;
