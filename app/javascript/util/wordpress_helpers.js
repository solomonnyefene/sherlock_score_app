import get from 'lodash/get';

const BASE_CONFIG = {
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
};

const externalResourcePath = ({ postId }) => (
  `https://www.sherlockscore.com/wp-json/wp/v2/posts/${postId}`
);

const request = (url, config = BASE_CONFIG) => {
  return window.fetch(url, config).then(results => results.json());
};

const getPostData = postId => {
  const url = externalResourcePath({ postId });
  return request(url);
};

const getPostImage = url => {
  return request(url);
};

export const getPost = postId => {
  let postData = {};

  return getPostData(postId)
    .then(post => {
      postData.id = get(post, 'id');
      postData.link = get(post, 'link');
      postData.title = get(post, 'title.rendered');

      // @TODO fix image fetch
      const imageUrl = get(post, '_links[wp:attachment][0].href');

      return getPostImage(imageUrl);
    })
    .then(image => {
      postData.image = image.source_url;
      return postData;
    });
};
