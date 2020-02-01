import React from 'react';

const WebhookPreview = ({ content }) => (
  <pre css={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(content)}</pre>
);

export default WebhookPreview;
