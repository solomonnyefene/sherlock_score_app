/**
 * A list of the integrations Sherlock supports. In the future this can be server by
 * the SCAR backend and adjusted to the product depending on feature flags, plan, etc.
 */
import appcuesIcon from "./appcues.png";
import hubspotIcon from "./hubspot.jpg";
import intercomIcon from "./intercom.png";
import salesforceIcon from "./salesforce.svg";
import segmentIcon from "./segment.png";
import slackIcon from "./slack.png";

const providers = [
  {
    name: "slack",
    readableName: "Slack",
    description: "Get important product engagement alerts in Slack.",
    icon: slackIcon
  },
  {
    name: "intercom",
    readableName: "Intercom",
    description: "Send Sherlock data to intercom for even better message targeting.",
    icon: intercomIcon
  },
  {
    beta: true,
    name: "hubspot",
    readableName: "Hubspot",
    description: "Sync all your key Sherlock engagement data with your Contact and Company contacts in Hubspot.",
    icon: ""
  },
  {
    name: "salesforce",
    readableName: "Salesforce",
    description: "You can push Sherlock data directly to your Salesforce account.",
    icon: salesforceIcon
  },
  {
    name: "segment",
    readableName: "Segment",
    description: "Make customer communication better with Sherlock scores.",
    icon: segmentIcon
  },
  {
    name: "appcues",
    readableName: "Appcues",
    description: "Send Sherlock data to Appcues for more targeted product adoption.",
    icon: appcuesIcon
  },
];

export default providers;
