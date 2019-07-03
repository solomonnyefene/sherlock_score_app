import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './expandable_link.module.scss';
import { titleize } from 'util/format';

class ExpandableLink extends Component {
  static propTypes = {
    text: PropTypes.string.isRequired,
    linkTo: PropTypes.string.isRequired,
    onExpandClick: PropTypes.func.isRequired,
  };

  state = {
    hover: false,
  };

  render () {
    const {
      hover,
    } = this.state;

    const {
      text,
      linkTo,
      onExpandClick,
    } = this.props;

    return (
      <div
        className={styles.container}
        onMouseEnter={() => this.setState({ hover: true })}
        onMouseLeave={() => this.setState({ hover: false })}
      >
        <Link
          value={text}
          to={linkTo}
        >
          {titleize(text)}
        </Link>
        <div
          onClick={onExpandClick}
          className={styles.expand}
        >
          <FontAwesomeIcon
            icon="expand"
            style={{ display: hover ? 'block' : 'none' }}
          />
        </div>
      </div>
    );
  }
}

export default ExpandableLink;
