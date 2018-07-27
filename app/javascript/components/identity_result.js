import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Avatar from 'components/avatar';
import { Link } from 'react-router-dom';

class IdentityResult extends Component {
  static propTypes = {
    identity: PropTypes.string.isRequired,
    __kmid: PropTypes.number.isRequired,
    styles: PropTypes.object,
  };

  render () {
    const { to = '/', identity, __kmid, styles = {}, } = this.props;

    return (
      <Link to={to}>
        <Avatar email={identity} className={styles.avatar} />
        <span className={styles.identity}>{identity}</span>
      </Link>
    );
  }
}

export default IdentityResult;
