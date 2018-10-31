import PropTypes from 'prop-types';
import React, { Component } from 'react';

import Avatar from 'components/avatar';
import styles from './avatar_box.scss';


class AvatarBox extends Component {
  static propTypes = {
    ...Avatar.propTypes,
    subtitle: PropTypes.string
  };

  render() {
    const { title, subtitle } = this.props;

    return (
      <div className={styles.photoContainer}>
        <Avatar {...this.props} />
        <h1>{title}</h1>
        {subtitle ? <h2>{subtitle}</h2> : null}
      </div>
    );
  }
}

export default AvatarBox;
