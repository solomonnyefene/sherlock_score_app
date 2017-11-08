import React, { Component } from 'react'
import styles from './index.scss'

import Heading from 'components/layout/heading'
import { Route } from 'react-router-dom';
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
    const destinations = integrations.map(i => <Destination {...i} />)
    return (
      <div>
        <Heading>Destinations</Heading>
        <div className={ styles.content }>
          <div className={ styles.destinations }>
            { destinations }
          </div>
        </div>
      </div>
    )
  }
}
