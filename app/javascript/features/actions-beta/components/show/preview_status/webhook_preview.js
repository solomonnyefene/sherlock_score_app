import React from 'react';

const WebhookPreview = ({ content }) => (
  <pre css={{ whiteSpace: 'pre-wrap' }}>{formatJSON(content)}</pre>
);

const formatJSON = content => {
  return JSON.stringify(content)
    .replace(/\{/, '{\n\t')
    .replace(/\}/, '\n}')
    .replace(/,/g, ',\n\t');
};

export default WebhookPreview;
