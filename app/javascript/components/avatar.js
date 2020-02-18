import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Gravatar from 'react-gravatar';
import { noop } from 'lodash';

import styles from './avatar.module.scss';

const DEFAULT_URL = 'https://cdn.sherlockscore.com/images/yello_circle_bug.png';

class Avatar extends Component {
  static propTypes = {
    email: PropTypes.string,
    className: PropTypes.string
  };

  state = {
    defaultImage: DEFAULT_URL
  };

  componentDidMount() {
    this._fetch();
  }

  componentWillReceiveProps(nextProps) {
    if (nextProps.email !== this.props.email) {
      this.setState({ defaultImage: DEFAULT_URL }, () => this._fetch());
    }
  }

  _fetch() {
    const { email } = this.props;
    const path = `${email}`.split('@')[1];
    const clearbitImage = `https://logo.clearbit.com/${path}`;

    if (path && email) {
      fetch(clearbitImage, { mode: 'no-cors' })
        .then(() => {
          this.setState({ defaultImage: clearbitImage });
        })
        .catch(noop);
    }
  }

  render() {
    const { email, className, size = 35 } = this.props;
    const { defaultImage } = this.state;
    const classes = classNames(className, styles.container);

    return (
      <div className={classes} style={{ width: size, height: size }}>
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
