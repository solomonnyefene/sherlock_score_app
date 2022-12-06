import React from 'react';
import SegmentPreview from './segment_preview';

export default function Segment(props) {
  console.log('PROPS FROM SEGMENT', props);
  return <SegmentPreview {...props} />;
}
