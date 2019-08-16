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
    name: "segment",
    readableName: "Segment",
    description:
      "Send Sherlock data back to Segment and send it to any Segment destination",
    icon: segmentIcon
  },
  {
    name: "slack",
    readableName: "Slack",
    description:
      "Send messages to a Slack Channel when a user enters a new segment.",
    icon: slackIcon
  },
  {
    name: "intercom",
    readableName: "Intercom",
    description:
      "Send Sherlock data to intercom for even better message targeting.",
    icon: intercomIcon
  },
  {
    name: "salesforce",
    readableName: "Salesforce",
    description:
      "Send Sherlock data to Salesforce accounts, contacts and opportunities.",
    icon: salesforceIcon
  },
  {
    name: "appcues",
    readableName: "Appcues",
    description:
      "Send Sherlock data to Appcues for more targeted product adoption.",
    icon: appcuesIcon
  },
  {
    beta: true,
    name: "hubspot",
    readableName: "Hubspot",
    description: "Send Sherlock data to Hubspot contacts.",
    icon: hubspotIcon
  }
];

export default providers;
