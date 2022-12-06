import React from 'react';
import {
  SectionContent,
  SectionTitle,
} from 'features/actions/components/show/step';
export default function SegmentPreview(props) {
  console.log('CURRENT SCOPE', props.scope);
  return (
    <div>
      <SectionTitle>
        {' '}
        <h2>
          Segment{' '}
          {props?.stepData?.action?.value?.key == 'create_event' &&
          props.scope == 'user'
            ? 'Event'
            : 'Trait'}
          &nbsp;Preview
        </h2>
        <small>
          When this action is fired, Sherlock will make the following call to
          Segment:
        </small>
      </SectionTitle>
      <SectionContent>
        <pre
          css={{
            whiteSpace: 'pre-wrap',
            border: '1px solid #dddddd',
            padding: '1em',
            minWidth: 480
          }}
        >
          {props?.stepData?.action?.value?.key == 'create_event'
            ? eventPreview(props)
            : traitPreview(props)}
        </pre>
      </SectionContent>
    </div>
  );
}

const traitPreview = (data) => {
  var scope = data?.scope;
  var trait_name = data?.stepData?.action?.value?.detail?.trait || '';
  var trait_value = data?.stepData?.action?.value?.detail?.trait_value || '';
  return `{
    "type": ${scope == 'user' ? 'identify' : 'group'},
    "traits" : {
      "${trait_name}": "${trait_value}"
    }
  }`;
};

const eventPreview = (data) => {
  var event_name = data?.stepData?.action?.value?.detail?.event_name || '';
  var action_name = 'Test Actions';
  return `{
    "type": "track",
    "event": "${event_name}",
    "properties": {
      "source": "Sherlock Action",
      "action name": "${data.title}"
    }
  }
  `;
};
