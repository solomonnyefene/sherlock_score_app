import Modal from 'react-modal';
import PlansTab from '../my_account/views/plans_tab';
import React from 'react';
import theme from '../theme';
import { AccountContext, SubscriptionContext } from '../lib/context';

const PlanUpgradeModal = ({
  description = 'Upgrade your plan to unlock more',
  onClose = () => {},
  open,
  title = 'Your plan is limited to 5 custom segments'
}) => {
  const account = React.useContext(AccountContext);
  const subscription = React.useContext(SubscriptionContext);
  return (
    <Modal
      isOpen={open}
      onRequestClose={onClose}
      style={{
        content: {
          bottom: 'auto',
          left: '40%',
          marginRight: '-50%',
          padding: '1rem 4rem',
          right: 'auto',
          top: '50%',
          transform: 'translate(-30%, -50%)',
          width: '50%'
        },
        overlay: { zIndex: 1000 }
      }}
    >
      <CloseButton onClick={onClose}>
        <i className="fas fa-times" />
      </CloseButton>
      <PlansTab
        account={account}
        borderless
        onClose={onClose}
        description={description}
        headerless
        subscription={subscription}
        title={title}
      />
    </Modal>
  );
};

const CloseButton = props => (
  <button
    css={{
      background: 'transparent',
      border: 'none',
      color: theme.colors.borderColor,
      cursor: 'pointer',
      fontSize: 16,
      position: 'absolute',
      right: 15,
      top: 15
    }}
    {...props}
  />
);

export default PlanUpgradeModal;
