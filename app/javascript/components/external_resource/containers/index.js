import React from 'react';
import PropTypes from 'prop-types';
import map from 'lodash/map';
import extend from 'lodash/extend';

import styles from './index.module.scss';
import { getPost } from 'util/wordpress_helpers';
import ExternalResourceList from 'components/external_resource/components/external_resource_list';

const CS_POSTS = [
  {
    type: 'support',
    label: 'Support',
    buttonLabel: 'Read post',
    id: 1,
    title: 'Take action with Sherlock',
    link: 'https://support.sherlockscore.com/en/articles/4318258-getting-started-with-your-sherlock-account'
  },
  {
    type: 'support',
    label: 'Support',
    buttonLabel: 'Read post',
    id: 2,
    title: 'Conecting Sherlock to other tools',
    link: 'https://support.sherlockscore.com/en/articles/4320163-connecting-your-sherlock-data-to-other-tools'
  }
];

const SALES_POSTS = [
  {
    type: 'blog',
    label: 'Blog',
    buttonLabel: 'Read post',
    id: 3,
    title: 'Finding PQLs with Sherlock',
    link: 'https://www.sherlockscore.com/blog/how-to-identify-your-product-qualified-leads-with-sherlock'
  },
  {
    type: 'blog',
    label: 'Blog',
    buttonLabel: 'Read post',
    id: 4,
    title: 'Activation vs Engagement',
    link: 'https://www.sherlockscore.com/blog/difference-between-activation-engagement'
  }
];

const OTHER_POSTS = [
  {
    type: 'support',
    label: 'Support',
    buttonLabel: 'Read the blog post',
    id: 5,
    title: 'Getting started with your Sherlock account',
    link: 'https://support.sherlockscore.com/en/articles/4318258-getting-started-with-your-sherlock-account'
  },
  {
    type: 'support',
    label: 'Support',
    buttonLabel: 'Read the blog post',
    id: 6,
    title: 'Best practices for creating engagment score',
    link: 'https://support.sherlockscore.com/en/articles/4318268-best-practices-for-creating-engagement-score-in-sherlock'
  }
];


const EMPTY_POST = {
  link: '',
  label: <div className={styles.bar} />,
  title: (
    <div className={styles.container}>
      <div className={styles.bar} />
      <div className={styles.bar} />
    </div>
  )
};

class ExternalResourceContainer extends React.Component {
  static propTypes = {
    userRole: PropTypes.string.isRequired
  };

  state = {
    posts: [
      extend({ id: 0 }, EMPTY_POST),
      extend({ id: 1 }, EMPTY_POST),
      extend({ id: 2 }, EMPTY_POST),
      extend({ id: 3 }, EMPTY_POST)
    ]
  };

  async componentDidMount() {
    const userPosts = this.getPostsIds();

    const posts = await Promise.all(
      map(userPosts, post => {
        return post.type === 'wordpress' ? getPost(post) : post;
      })
    );

    this.setState({ posts });
  }

  getPostsIds = () => {
    const { userRole } = this.props;

    switch (userRole) {
      case 'Customer Success':
        return CS_POSTS
      case 'Sales':
        return SALES_POSTS
      default:
        return OTHER_POSTS
    }
  };

  render() {
    const { posts } = this.state;

    return <ExternalResourceList posts={posts} />;
  }
}

export default ExternalResourceContainer;
