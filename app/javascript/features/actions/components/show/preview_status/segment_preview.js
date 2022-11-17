import React from 'react';

export default function SegmentPreview(props) {
  return (
    <div>
      <span style={{fontSize: '18pt'}}>
        Segment{' '}
        {props?.stepData?.action?.value?.key == 'create_event' &&
        props.scope == 'user'
          ? 'Event'
          : 'Trait'}
        Preview
      </span>
      <p className='mt-1' style={{fontSize: '14pt'}}>
        When this action is fired, Sherlock will make the following call to
        Segment
      </p>
      <pre css={{ whiteSpace: 'pre-wrap' }}>
        {props?.stepData?.action?.value?.key == 'create_event'
          ? eventPreview(props)
          : traitPreview(props)}
      </pre>
    </div>
  );
}

const traitPreview = (data) => {
  var scope = data?.scope;
  var trait_name = data?.stepData?.action?.value?.detail?.trait || '';
  var trait_value = data?.stepData?.action?.value?.detail?.trait_value || '';
  return `
  {
    "type": ${scope == 'user' ? 'identify' : 'group'},
    "traits" : {
      "${trait_name}": "${trait_value}"
    }
  }`;
};

const eventPreview = (data) => {
  var event_name = data?.stepData?.action?.value?.detail?.event_name || '';
  var action_name = 'Test Actions';
  return `
  {
    "type": "track",
    "event": "${event_name}",
    "properties": {
      "source": "Sherlock Action",
      "action name": "${data.title}"
    }
  }
  `;
};
