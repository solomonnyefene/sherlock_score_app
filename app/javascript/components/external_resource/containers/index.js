import React from 'react';
import PropTypes from 'prop-types';
import map from 'lodash/map';
import extend from 'lodash/extend';

import styles from './index.module.scss';
import { getPost } from 'util/wordpress_helpers';
import ExternalResourceList from 'components/external_resource/components/external_resource_list';

const BASE_POSTS = [
  43,
  1225,
];

const CS_POSTS = [
  1222,
];

const SALES_POSTS= [
  49,
];

const OTHER_POSTS = [
  1224,
];

const EMPTY_POST = {
  link: '',
  title: (
    <div className={styles.container}>
      <div className={styles.bar} />
      <div className={styles.bar} />
    </div>
  ),
};

class ExternalResourceContainer extends React.Component {
  static propTypes = {
    userRole: PropTypes.string.isRequired,
  };

  state = {
    posts: [
      extend({ id: 0 }, EMPTY_POST),
      extend({ id: 1 }, EMPTY_POST),
      extend({ id: 2 }, EMPTY_POST),
    ],
  };

  async componentDidMount() {
    const postsIds = this.getPostsIds();

    const posts = await Promise.all(
      map(postsIds, postId => {
        return getPost(postId);
      })
    );

    this.setState({ posts });
  };

  getPostsIds = () => {
    const { userRole } = this.props;

    switch (userRole) {
      case 'Customer Success':
        return [ ...BASE_POSTS, ...CS_POSTS ];
      case 'Sales':
        return [ ...BASE_POSTS, ...SALES_POSTS ];
      default:
        return [ ...BASE_POSTS, ...OTHER_POSTS ];
    }
  };

  render () {
    const {
      posts,
    } = this.state;

    return <ExternalResourceList posts={posts} />;
  };
}

export default ExternalResourceContainer;
