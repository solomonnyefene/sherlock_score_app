import React, { Component } from 'react'
import Button from 'components/button'
import mountReactions, { ADD_CONFIGURATION } from 'modules/connection/reactions/configure_slack'
import styles from '../index.scss'

class SlackConfigurationList extends Component {
  componentWillMount() {
    mountReactions()
  }
  render() {
    const { hub, scoreId } = this.props
    return [
      <div className={ styles.options }>
      <p>I list the Slack configs.</p>
      </div>,
      <div className={ styles.footer }>
        <Button onClick={() => hub.emit(ADD_CONFIGURATION, scoreId)}>Add Configuration</Button>
      </div>
    ]
  }
}

export default SlackConfigurationList
