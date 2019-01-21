import React from 'react';
import PropTypes from 'prop-types';
import map from 'lodash/map';

import styles from './external_resource.scss';
import ExternalResource from 'components/external_resource/components/external_resource';

class ExternalResourceList extends React.Component {
  static propTypes = {
    posts: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.number.isRequired,
        link: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        image: PropTypes.string.isRequired,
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
