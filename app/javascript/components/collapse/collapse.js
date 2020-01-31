import PropTypes from 'prop-types';
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronRight } from '@fortawesome/pro-solid-svg-icons';

import Body from '../body';
import theme from '../../theme';

const Collapse = ({ children, icon, onClickOpen, opened, title }) => (
  <Container>
    <section
      css={[
        { padding: '1.5rem' },
        opened && { borderBottom: `2px solid ${theme.colors.borderColor}` }
      ]}
    >
      <div
        css={{
          alignItems: 'center',
          color: theme.colors.lightText,
          cursor: 'pointer',
          display: 'flex',
          fontSize: '0.9rem'
        }}
        onClick={onClickOpen}
      >
        <span
          css={{
            transform: `rotate(${opened ? '90' : '0'}deg)`,
            transition: '0.5s'
          }}
        >
          {icon}
        </span>
        <Body css={{ margin: 0, paddingLeft: '.5rem' }}>{title}</Body>
      </div>
    </section>
    {opened && children}
  </Container>
);

Collapse.propTypes = {
  children: PropTypes.node.isRequired,
  icon: PropTypes.node,
  onClickOpen: PropTypes.func.isRequired,
  opened: PropTypes.bool.isRequired,
  title: PropTypes.node.isRequired
};

Collapse.defaultProps = {
  icon: <FontAwesomeIcon icon={faChevronRight} size="sm" />
};

const Container = props => (
  <div
    css={{
      backgroundColor: theme.colors.contentBackground,
      border: `2px solid ${theme.colors.borderColor}`,
      width: '100%'
    }}
    {...props}
  />
);

export default Collapse;
