import React from 'react';
import PropTypes from 'prop-types';

import styles from './external_resource.module.scss';

class ExternalResource extends React.Component {
  static propTypes = {
    post: PropTypes.shape({
      title: PropTypes.oneOfType([
        PropTypes.string,
        PropTypes.element,
      ]).isRequired,
      id: PropTypes.number.isRequired,
      link: PropTypes.string.isRequired,
      image: PropTypes.string,
    }).isRequired,
  };

  handleClick = url => {
    return url ? window.open(url, '_blank') : null;
  };

  render () {
    const {
      post,
    } = this.props;

    const backgroundStyle = {
      backgroundImage: `url(${post.image})`,
    };

    return (
      <div
        className={styles.card}
        onClick={() => this.handleClick(post.link)}
      >
        <div
          style={backgroundStyle}
          className={styles.thumbnail}
        />
        <div className={styles.title}>
          { post.title }
        </div>
      </div>
    );
  };
}

export default ExternalResource;
