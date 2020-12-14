/**
 * A list of the integrations Sherlock supports. In the future this can be server by
 * the SCAR backend and adjusted to the product depending on feature flags, plan, etc.
 */
import appcuesIcon from './assets/appcues.png';
import hubspotIcon from './assets/hubspot.svg';
import intercomIcon from './assets/intercom.png';
import salesforceIcon from './assets/salesforce.svg';
import segmentIcon from './assets/segment.png';
import sherlockIcon from '../../../../assets/images/yellow_circle_bug.png';
import slackIcon from './assets/slack.png';
import gmailIcon from './assets/gmail.svg';
import pipedriveIcon from './assets/pipedrive.png';
import copperIcon from './assets/copper.png';

import appcuesDetails from './details/appcues';
import hubspotDetails from './details/hubspot';
import intercomDetails from './details/intercom';
import salesforceDetails from './details/salesforce';
import segmentDetails from './details/segment';
import slackDetails from './details/slack';
import gmailDetails from './details/gmail';
import pipedriveDetails from './details/pipedrive'
import copperDetails from './details/copper';
import copper from './details/copper';

const providers = ({
  hasGmailConnection = false,
  premiumConnections = false
} = {}) => {
  const allProviders = [
    {
      name: 'slack',
      readableName: 'Slack',
      description: 'Get important product engagement alerts in Slack.',
      icon: slackIcon,
      details: slackDetails
    },
    {
      name: 'intercom',
      readableName: 'Intercom',
      description:
        'Send Sherlock data to intercom for even better message targeting.',
      icon: intercomIcon,
      details: intercomDetails
    },
    {
      beta: true,
      name: 'hubspot',
      readableName: 'Hubspot',
      description:
        'Sync all your key Sherlock engagement data with your Contact and Company contacts in Hubspot.',
      icon: hubspotIcon,
      details: hubspotDetails
    },
    {
      name: 'segment',
      readableName: 'Segment',
      description: 'Make customer communication better with Sherlock scores.',
      icon: segmentIcon,
      details: segmentDetails
    },
    {
      name: 'appcues',
      readableName: 'Appcues',
      description:
        'Send Sherlock data to Appcues for more targeted product adoption.',
      icon: appcuesIcon,
      details: appcuesDetails
    },
    {
      name: 'sherlock_chrome_extension',
      readableName: 'Sherlock Chrome Extension',
      description:
        'Lookup Sherlock scores of customers directly from your Chrome browser.',
      icon: sherlockIcon
    },
    {
      name: 'pipedrive',
      readableName: 'Pipedrive',
      description: 'Send Sherlock data to Pipedrive to close more deals.',
      icon: pipedriveIcon,
      details: pipedriveDetails
    },
    {
      name: 'copper',
      readableName: 'Copper',
      description: 'Send Sherlock data to Copper to close more deals.',
      icon: copperIcon,
      details: copperDetails
    }
  ];

  if (hasGmailConnection) {
    allProviders.push({
      name: 'google-oauth2',
      readableName: 'Gmail',
      description:
        'Trigger emails using Sherlock data from your personal inbox',
      icon: gmailIcon,
      details: gmailDetails
    });
  }

  if (premiumConnections) {
    allProviders.push({
      name: 'salesforce',
      readableName: 'Salesforce',
      description:
        'You can push Sherlock data directly to your Salesforce account.',
      icon: salesforceIcon,
      details: salesforceDetails
    });
  }

  return allProviders;
};

export default providers;
