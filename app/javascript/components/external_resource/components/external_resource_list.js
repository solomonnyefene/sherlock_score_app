import PropTypes from 'prop-types';
import React from 'react';
import map from 'lodash/map';

import ExternalResource from 'components/external_resource/components/external_resource';
import Title from 'components/title';
import styles from './external_resource.module.scss';

class ExternalResourceList extends React.Component {
  static propTypes = {
    posts: PropTypes.arrayOf(
      PropTypes.shape({
        title: PropTypes.oneOfType([PropTypes.string, PropTypes.element])
          .isRequired,
        id: PropTypes.number.isRequired,
        link: PropTypes.string.isRequired,
        image: PropTypes.string
      }).isRequired
    ).isRequired
  };

  render() {
    const { posts } = this.props;

    return (
      <div style={{ padding: '0 30px' }} className={styles.container}>
        <div className={styles.title}>
          <Title>Quite eager to get started?</Title>
        </div>
        <div className={styles.container}>
          {map(posts, post => (
            <ExternalResource key={post.id} post={post} />
          ))}
        </div>
      </div>
    );
  }
}

export default ExternalResourceList;
