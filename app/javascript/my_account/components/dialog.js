import BaseModal from '../../modals/base_modal';
import Button from '../../components/button_with_icon';
import PropTypes from 'prop-types';
import React from 'react';

const ConfirmDialog = ({ email, onClose, onConfirm }) => {
  return (
    <BaseModal>
      <div>
        <BackScreen onClick={onClose} />
        <Modal>
          <Content>
            <Title>Remove member from team</Title>
            <Question>
              Are you sure you want to remove {email} from your team?
              <br />
              This action cannot be undone.
            </Question>
          </Content>
          <ButtonContainer>
            <Button
              data-testid="click-btn"
              variant="danger"
              onClick={onConfirm}
              css={{ marginRight: 20 }}
            >
              Remove from team
            </Button>
            <Button
              data-testid="close-btn"
              variant="outline"
              onClick={onClose}
              css={{ color: 'black' }}
            >
              Nevermind
            </Button>
          </ButtonContainer>
        </Modal>
      </div>
    </BaseModal>
  );
};

ConfirmDialog.propTypes = {
  email: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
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
      padding: 50,
      position: 'fixed',
      top: '40%',
      transform: 'translate(-50%, -50%)',
      width: 600,
      zIndex: 1000,
    }}
    {...props}
  />
);

const Content = (props) => (
  <div
    css={{ alignItems: 'center', display: 'flex', flexDirection: 'column' }}
    {...props}
  />
);

const Title = (props) => (
  <h1
    css={{ color: 'black', fontSize: '23px', marginBottom: '20px' }}
    {...props}
  />
);

const Question = (props) => (
  <p css={{ lineHeight: '1.5', textAlign: 'center' }} {...props} />
);

const ButtonContainer = (props) => (
  <div
    css={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}
    {...props}
  />
);

export default ConfirmDialog;
