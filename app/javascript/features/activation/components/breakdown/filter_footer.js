import React from 'react';
import PropTypes from 'prop-types';

import Button from 'components/button_with_icon';

const Footer = ({ hasFilter, onClickClear, onClickApply, onClickCancel }) => {
  return (
    <footer
      css={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: hasFilter ? 'space-between' : 'flex-end',
        padding: '25px 20px',
        borderTop: '2px',
        borderTopWidth: '2px',
        borderTopColor: '#dddddd',
        borderTopStyle: 'solid',
      }}
    >
      {hasFilter && (
        <ClearButton onClick={onClickClear}>Clear all filters</ClearButton>
      )}
      <ButtonsContainer>
        <Button
          variant="grey"
          key="breakdown-cancel-filter"
          onClick={onClickCancel}
          style={{ marginRight: '1em' }}
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          key="breakdown-apply-filter"
          onClick={onClickApply}
        >
          Apply filters
        </Button>
      </ButtonsContainer>
    </footer>
  );
};

const ButtonsContainer = (props) => (
  <span
    css={{
      display: 'flex',
      alignItems: 'center',
    }}
    {...props}
  />
);

const ClearButton = (props) => (
  <button
    css={{
      backgroundColor: 'transparent',
      border: 'none',
      fontSize: '14px',
      color: '#858585',
      textDecoration: 'underline',
      alignSelf: 'flex-end',
      cursor: 'pointer',
    }}
    {...props}
  />
);

Footer.propTypes = {
  onClickClear: PropTypes.func.isRequired,
  onClickCancel: PropTypes.func.isRequired,
  onClickApply: PropTypes.func.isRequired,
  hasFilter: PropTypes.bool.isRequired,
};

export default Footer;
