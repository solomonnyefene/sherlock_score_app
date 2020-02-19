import Modal from 'react-modal';
import PlanUpgradeList from './plan_upgrade_list';
import React from 'react';
import theme from '../theme';

const PlanUpgradeModal = ({
  description = 'Upgrade your plan to unlock more',
  onClose = () => {},
  open,
  title = 'Your plan is limited to 5 custom segments'
}) => (
  <Modal
    isOpen={open}
    onRequestClose={onClose}
    style={{ overlay: { zIndex: 1000 } }}
  >
    <CloseButton onClick={onClose}>
      <i className="fas fa-times" />
    </CloseButton>
    <PlanUpgradeList description={description} title={title} />
  </Modal>
);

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
