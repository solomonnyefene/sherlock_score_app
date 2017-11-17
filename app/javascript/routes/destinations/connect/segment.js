import React, { Component } from 'react'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import MaterialIcon from 'material-icons-react'
import styles from './index.scss'

class ConnectSegment extends Component {
  render() {
    return (
      <div>
        <Heading><Link to="/destinations">Destinations</Link> / Segment</Heading>
        <div className={ styles.content }>
          <div className={ styles.card }>
            <h1 className={ styles.title }>Connect to Segment</h1>
            <span className={ styles.description }>
              hi i'm desc
            </span>
            <Button>
              Connect to Segment
            </Button>
          </div>
        </div>
      </div>
    )
  }
}

export default ConnectSegment
