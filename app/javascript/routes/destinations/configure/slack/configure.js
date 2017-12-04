import React, { Component } from 'react'
import Button from 'components/button'
import styles from '../index.scss'
import { CANCEL_CONFIGURATION } from 'modules/connection/reactions/base'

class Configure extends Component {
  constructor(props) {
    super(props)

    this.handleCancel = this.handleCancel.bind(this)
  }
  handleCancel() {
    this.props.hub.emit(CANCEL_CONFIGURATION, this.props.scoreId)
  }
  render () {
    return [
      <div className={ styles.options }>
      <p>I confgiure the Slack tings.</p>
      </div>,
      <div className={ styles.footer }>
        <Button onClick={ this.handleCancel }>Cancel</Button>
        <Button>Next Step</Button>
      </div>
    ]
  }
}

export default Configure
