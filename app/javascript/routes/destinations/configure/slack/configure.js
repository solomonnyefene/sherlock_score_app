import React, { Component } from 'react'
import Button from 'components/button'
import styles from '../index.scss'

class Configure extends Component {
  render () {
    return [
      <div className={ styles.options }>
      <p>I confgiure the Slack tings.</p>
      </div>,
      <div className={ styles.footer }>
        <Button>Cancel</Button>
        <Button>Next Step</Button>
      </div>
    ]
  }
}

export default Configure
