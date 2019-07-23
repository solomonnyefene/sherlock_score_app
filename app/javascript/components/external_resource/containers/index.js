import React from 'react';
import PropTypes from 'prop-types';
import map from 'lodash/map';
import extend from 'lodash/extend';

import styles from './index.module.scss';
import { getPost } from 'util/wordpress_helpers';
import ExternalResourceList from 'components/external_resource/components/external_resource_list';

const BASE_POSTS = [
  {
    type: 'wordpress',
    label: 'Support',
    buttonLabel: 'Read the article',
    id: 43,
  },
  {
    id: 1,
    type: 'support',
    label: 'Support',
    buttonLabel: 'Read the article',
    link: 'https://support.sherlockscore.com/en/articles/3028039-setting-up-sherlock-alerts',
    title: 'Setting up Sherlock Alerts',
  },
];

const CS_POSTS = [
  {
    type: 'wordpress',
    label: 'Blog',
    buttonLabel: 'Read the blog post',
    id: 1222,
  },
  {
    type: 'wordpress',
    label: 'Blog',
    buttonLabel: 'Read the blog post',
    id: 1225,
  },
];

const SALES_POSTS= [
  {
    type: 'wordpress',
    label: 'Blog',
    buttonLabel: 'Read the blog post',
    id: 339,
  },
  {
    type: 'wordpress',
    label: 'Blog',
    buttonLabel: 'Read the blog post',
    id: 49,
  },
];

const OTHER_POSTS = [
  {
    type: 'wordpress',
    label: 'Blog',
    buttonLabel: 'Read the blog post',
    id: 1224,
  },
  {
    type: 'wordpress',
    label: 'Blog',
    buttonLabel: 'Read the blog post',
    id: 1225,
  },
];

const EMPTY_POST = {
  link: '',
  label: (
    <div className={styles.bar} />
  ),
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
      extend({ id: 3 }, EMPTY_POST),
    ],
  };

  async componentDidMount() {
    const userPosts = this.getPostsIds();

    const posts = await Promise.all(
      map(userPosts, post => {
        return post.type === 'wordpress' ? getPost(post.id, post.label) : post;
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
