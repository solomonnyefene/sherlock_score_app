import React from 'react';
import PropTypes from 'prop-types';
import map from 'lodash/map';

import styles from './external_resource.module.scss';
import ExternalResource from 'components/external_resource/components/external_resource';

class ExternalResourceList extends React.Component {
  static propTypes = {
    posts: PropTypes.arrayOf(
      PropTypes.shape({
        title: PropTypes.oneOfType([
          PropTypes.string,
          PropTypes.element,
        ]).isRequired,
        id: PropTypes.number.isRequired,
        link: PropTypes.string.isRequired,
        image: PropTypes.string,
      }).isRequired,
    ).isRequired,
  };

  render () {
    const {
      posts,
    } = this.props;

    return (
      <div className={styles.container}>
        { map(posts, post => <ExternalResource key={post.id} post={post} />) }
      </div>
    );
  };
}

export default ExternalResourceList;
