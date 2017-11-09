import React, { Component } from 'react'
import Toggle from 'react-toggle'
import styles from './configure.scss'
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

const Success = () => (
  <div className={ styles.success }>
    <span className={ styles.icon }>
      <MaterialIcon icon="check_circle" size={20} />
    </span>
    <span>Congratulations! You are now connected with Salesforce!</span>
  </div>
)

export default class ConfigureDestination extends Component {
  render() {
    const {
      match: {
        params: { integrationId, success }
      }
    } = this.props

    const integration = integrations.find(i => i.id === integrationId)

    return (
      <div>
        <Heading><Link to="/destinations">Destinations</Link> / { integration.name }</Heading>
        <div className={ styles.content }>
          <Success />
          <div className={ styles.card }>
            <h1 className={ styles.title }>Configure { integration.name }</h1>
            <span className={ styles.description }>
              Please select which score profiles you'd like to sync.
            </span>
            <div className={ styles.score }>
              <div className={ styles.header }>
                <span className={ styles.arrow }>
                  <MaterialIcon icon="keyboard_arrow_right" size={18} />
                </span>
                <h2>Paying SaaS users</h2>
                <Toggle
                  className={ styles.toggle }
                  icons={false}
                  defaultChecked={false}
                  onChange={console.log} />
              </div>
            </div>

            <div className={ styles.score }>
              <div className={ styles.header }>
                <span className={ styles.arrow }>
                  <MaterialIcon icon="keyboard_arrow_down" size={18} />
                </span>
                <h2>Trial users</h2>
                <Toggle
                  className={ styles.toggle }
                  icons={false}
                  defaultChecked={true}
                  onChange={console.log} />
              </div>
              <div className={ styles.options }>
                <p>Which users would you like to send?</p>
              </div>
              <div className={ styles.footer }>
                <Button disabled>Save Configuration</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }
}
