import BaseModal from '../modals/base_modal';
import PlanUpgradeList from './plan_upgrade_list';
import PropTypes from 'prop-types';
import React from 'react';

const PlanUpgradeModal = ({
  description = 'Upgrade your plan to unlock more',
  onClose = () => {},
  title = 'Your plan is limited to 5 custom segments'
}) => (
  <BaseModal>
    <Fade onClick={onClose}>
      <FixedContainer>
        <CloseButton>
          <i className="fas fa-times" />
        </CloseButton>
        <PlanUpgradeList title={title} description={description} />
      </FixedContainer>
    </Fade>
  </BaseModal>
);

PlanUpgradeModal.propTypes = {
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired
};

const Fade = props => (
  <div
    css={{
      position: 'fixed',
      top: '0',
      right: '0',
      left: '0',
      bottom: '0',
      background: 'rgba(0,0,0,.4)',
      zIndex: '$modalScreen'
    }}
    {...props}
  />
);

const FixedContainer = props => (
  <div
    css={{
      position: 'absolute',
      padding: '20px',
      top: '0',
      left: '50%',
      transform: 'translateX(-50%)',
      marginTop: '30px',
      maxHeight: '85vh',
      minWidth: '55vw',
      backgroundColor: 'white',
      borderRadius: '4px',
      boxShadow: '1px 3px 5px rgba(0,0,0,0.5)',
      overflow: 'auto'
    }}
    {...props}
  />
);

const CloseButton = props => (
  <button
    css={{
      position: 'absolute',
      top: '15px',
      right: '15px',
      color: '#dddddd',
      cursor: 'pointer',
      background: 'transparent',
      border: 'none',
      fontSize: '16px'
    }}
    {...props}
  />
);

export default PlanUpgradeModal;
