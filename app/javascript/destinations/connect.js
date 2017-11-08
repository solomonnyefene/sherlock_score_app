import React, { Component } from 'react'
import styles from './connect.scss'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import MaterialIcon from 'material-icons-react'
import segmentIcon from './segment.png'
import slackIcon from './slack.png'

const integrations = [
  { id: 'segment', name: 'Segment', description: 'Send Sherlock data back to Segment and send it to any Segment destination', icon: segmentIcon },
  { id: 'slack', name: 'Slack', description: 'Something cool happens when you connect Slack.', icon: slackIcon }
]

const Destination = ({ name, description, icon }) =>
<div className={ styles.destination }>
  <div className={ styles.icon } style={{ backgroundImage:`url(${ icon })` }}></div>
  <div>
    <h1 className={ styles.name }>{ name }</h1>
    <span className={ styles.description }>
      { description }
    </span>
  </div>
  <span className={ styles.arrow }>
    <MaterialIcon icon="keyboard_arrow_right" size={48} />
  </span>
</div>

export default class Destinations extends Component {
  render() {
    const integration = integrations.find(i => i.id === this.props.match.params.integrationId)
    return (
      <div>
        <Heading><Link to="/destinations">Destinations</Link> / { integration.name }</Heading>
        <div className={ styles.content }>
          <div className={ styles.card }>
            <h1 className={ styles.title }>Connect to { integration.name }</h1>
            <span className={ styles.description }>
              { integration.description }
            </span>
            <Button>
              Connect to { integration.name }
            </Button>
          </div>
        </div>
      </div>
    )
  }
}
