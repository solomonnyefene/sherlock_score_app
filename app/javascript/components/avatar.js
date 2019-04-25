import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Gravatar from 'react-gravatar';
import { noop } from 'lodash';

import styles from './avatar.scss';

const DEFAULT_URL = 'https://cdn.filestackcontent.com/ARVNFDkIFTCy2nOXvYSoLz/output=secure:true/security=policy:eyJleHBpcnkiOiAxNTU2MTM0Njk5LCAiY2FsbCI6IFsicmVhZCIsICJzdGF0IiwgImNvbnZlcnQiLCAicGljayIsICJzdG9yZSJdfQ==,signature:5b99a33657663d472bde48a9f2a94a46065167f25524ce4cfaede59f09830ce4/Nc9hk1COQualtzD0s1bN';

class Avatar extends Component {
  static propTypes = {
    email: PropTypes.string,
    className: PropTypes.string
  };

  state = {
    defaultImage: DEFAULT_URL,
  };

  componentDidMount() {
    this._fetch()
  }

  componentWillReceiveProps (nextProps) {
    if (nextProps.email !== this.props.email) {
      this.setState({ defaultImage: DEFAULT_URL }, () => this._fetch())
    }
  }

  _fetch () {
    const { email } = this.props;
    const path = `${email}`.split('@')[1];
    const clearbitImage = `https://logo.clearbit.com/${path}`;

    if (path && email) {
      fetch(clearbitImage).then(() => {
        this.setState({ defaultImage: clearbitImage });
      }).catch(noop);
    }
  }

  render() {
    const { email, className, size = 35 } = this.props;
    const { defaultImage } = this.state;
    const classes = classNames(className, styles.container);

    return (
      <div
        className={classes}
        style={{ width: size, height: size }}
      >
        <Gravatar
          size={size}
          email={email}
          default={defaultImage}
          className={styles.avatar}
        />
      </div>
    );
  }
}

export default Avatar;
