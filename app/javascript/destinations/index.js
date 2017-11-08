import React, { Component } from 'react'
import styles from './index.scss'

import Heading from 'components/layout/heading'
import MaterialIcon from 'material-icons-react'

import segmentIcon from './segment.png'

export default class Destinations extends Component {
  render() {
    return (
      <div>
        <Heading>Destinations</Heading>
        <div className={ styles.content }>
          <div className={ styles.destinations }>
            <div className={ styles.destination }>
              <div className={ styles.icon } style={{ backgroundImage:`url(${segmentIcon})` }}></div>
              <div>
                <h1 className={ styles.name }>Segment</h1>
                <span className={ styles.description }>Send Sherlock data back to Segment and send it to any Segment destination</span>
              </div>
              <span className={ styles.arrow }>
                <MaterialIcon icon="keyboard_arrow_right" size={48} />
              </span>
            </div>
            <div className={ styles.destination }>
              slack
            </div>
            <div className={ styles.destination }>
              facebook audiences
            </div>
          </div>
        </div>
      </div>
    )
  }
}
