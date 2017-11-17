/**
 * A list of the integrations Sherlock supports. In the future this can be server by
 * the SCAR backend and adjusted to the product depending on feature flags, plan, etc.
 */
import segmentIcon from './segment.png'
import slackIcon from './slack.png'

const providers = [
  { name: 'segment', readableName: 'Segment', description: 'Send Sherlock data back to Segment and send it to any Segment destination', icon: segmentIcon },
  { name: 'slack', readableName: 'Slack', description: 'Send messages to a Slack Channel when a user enters a new segment.', icon: slackIcon }
]

export default providers
