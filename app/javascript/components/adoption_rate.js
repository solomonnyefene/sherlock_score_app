import React from 'react';

import HelpText from 'components/help_text';
import { percentage } from 'util/format';

export default ({ scoredEvents, scoringProfileEvents, scope, suffix = '' }) => (
  <HelpText
    label={percentage(scoredEvents / scoringProfileEvents)}
    tooltip={`This ${scope} has done ${scoredEvents} of your ${scoringProfileEvents} scored event${
      scoringProfileEvents > 1 ? 's' : ''
    } ${suffix}`}
  />
);
