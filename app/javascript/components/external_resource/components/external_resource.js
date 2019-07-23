import React from 'react';
import PropTypes from 'prop-types';
import isString from 'lodash/isString';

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

    return (
      <div className={styles.card}>
        <p className={styles.postType}>
          {isString(post.label) ? `[${post.label}]` : post.label}
        </p>
        <p className={styles.postTitle}>
          { post.title }
        </p>
        <a href={post.link} target="_blank" className={styles.button}>
          { post.buttonLabel || '. . .' }
        </a>
      </div>
    );
  };
}

export default ExternalResource;
