import React from 'react';

import TextArea from 'components/text_area';

const WebhookPreview = ({ content }) => {
  const transform = (content = []) => {
    const contentKeys = content.reduce(
      (acc, cur) => ({ ...acc, [cur.value]: '...' }),
      {}
    );
    return JSON.stringify(contentKeys, null, 2);
  };

  return <JSONViewer>{transform(content)}</JSONViewer>;
};

const JSONViewer = props => (
  <TextArea
    readonly="readonly"
    css={{
      fontFamily: 'monospace',
      width: '100%',
      height: 200
    }}
    {...props}
  />
);

export default WebhookPreview;
