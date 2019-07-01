import get from 'lodash/get';
import isObject from 'lodash/isObject';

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

const fetchPostImage = url => {
  return request(url);
};

const getDefaultImage = postId => {
  switch (postId) {
    case 43:
      return 'https://www.sherlockscore.com/wp-content/uploads/2019/03/57vBxr_t20_v3ANap.jpg';
    case 1224:
      return 'https://www.sherlockscore.com/wp-content/uploads/2019/01/twenty20_e9e5bf56-9c0a-48ba-aafa-2d75dc61ade6.jpg';
    default:
      return '';
  }
};

export const getPost = postId => {
  let postData = {};

  return getPostData(postId)
    .then(post => {
      postData.id = get(post, 'id');
      postData.link = get(post, 'link');
      postData.title = get(post, 'title.rendered');

      const jetpackImage = get(post, 'jetpack_featured_media_url', null);
      const imageUrl = get(post, '_links[wp:featuredmedia][0].href', null);

      return jetpackImage || (imageUrl && fetchPostImage(imageUrl));
    })
    .then(image => {
      if (!image) {
        postData.image = getDefaultImage(postData.id);
      } else {
        postData.image = isObject(image) ? get(image, 'source_url', null) : image;
      }

      return postData;
    });
};
