import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Gravatar from 'react-gravatar';
import { get } from 'util/request_helpers';

import styles from './avatar.scss';

class Avatar extends Component {
  static propTypes = {
    email: PropTypes.string,
    className: PropTypes.string
  };

  constructor ({ email='' }) {
    super();

    const defaultURL = 'https://cdn.filestackcontent.com/bn0058dnSS2zyeDqkMO5';
    const defaultDataURI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkCAAAAADEa8dEAAABcklEQVQ4y+WUXU/CMBSGn+6DsYmGMFD8QIUEE73y//8PjYEomKggAZwwYGPQecFGGIx4r+emp+nT9pw3bytG/B4KfxnS1lnojALDzGsQDsaBYtnGeknEOs1aUwDtOu+2PQDl7ERsQeNGiGX6k1BUX8gWs4vRELuahJaPvlHNwbQZKLJ0KYBxU9YKicK7vqjnAKuCtC4FwGGF92R3X9hZvBEUIB+VYuPPEtCcHN5D4x0UMvF+wSQBSTTmIT5kWEbQMowF2hDz6Lx4AUX64WreB31X8dPrDJSys7YEcN5SFI9CrT4N3IIZjB3U5T6Ig7v2pAOo5739EOat8x2opq330q9beIYOC+1M3+MCoNORlMv9D8nxhZIOyRcH6HYBem5dTzVd29nYPG3KNKg7TNQxfZUyFj8WXrbW/S5W42AYCitx0pUSMaJ2f6NGfqaiJZ3ptnyATC0H3vMMQKvY2x6Xn66nHpW1Vf49Nw5O9J2H8H8/jB9+tom80MqIOwAAAABJRU5ErkJggg==';

    this.state = {
      defaultImage: defaultURL
    };
  }

  componentDidMount() {
    const { email } = this.props;
    const path = `${email}`.split('@')[1];
    const clearbitImage = `https://logo.clearbit.com/${path}`;

    if (path && email !== '@null.com') {
      fetch(clearbitImage, {
        method: 'GET'
      }).then(() => {
        this.setState({ defaultImage: clearbitImage });
      });
    }
  }

  render() {
    const { email, className, size=35 } = this.props;
    const { defaultImage } = this.state;
    const classes = classNames(className, styles.container);

    return (
      <div
        className={classes}
        style={{ width: size, height: size }}
      >
        <Gravatar size={size} email={email} default={defaultImage} className={styles.avatar} />
      </div>
    );
  }
}

export default Avatar;
