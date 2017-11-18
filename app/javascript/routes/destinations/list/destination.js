import React, { Component } from 'react'
import classNames from 'classnames'
import styles from './destination.scss'

import MaterialIcon from 'material-icons-react'
import Button from 'components/button'

class Destination extends Component {
  constructor(props) {
    super(props)

    this.onConnectClick = this.onConnectClick.bind(this)
    this.onConfigureClick = this.onConfigureClick.bind(this)
    this.renderScoreCount = this.renderScoreCount.bind(this)
    this.renderConnect = this.renderConnect.bind(this)
  }
  onConnectClick(e) {
    e.preventDefault()
    const { name } = this.props.provider
    window.location = `/destinations/auth/${ name }`
  }
  onConfigureClick(e) {
    e.preventDefault()
    const { id, provider } = this.props.connection

    if (id) {
      window.location = `/destinations/${ provider }/configure`
    }
  }
  renderScoreCount() {
    const { monitored_segment_count } = this.props.connection
    return (
      <div className={ styles.right }>
        <div className={ styles.circle } />
        <span className={ styles.count }>
          { monitored_segment_count } score profile synced
        </span>
        <span className={ styles.arrow }>
          <MaterialIcon icon="keyboard_arrow_right" size={48} />
        </span>
      </div>
    )
  }
  renderConnect() {
    const { readableName } = this.props.provider
    return (
      <div className={ styles.right }>
        <Button onClick={this.onConnectClick}>Connect { readableName }</Button>
      </div>
    )
  }
  render() {
    const { provider, connection } = this.props
    const {
      name,
      icon,
      readableName,
      description
    } = provider
    return (
      <div key={name} onClick={this.onConfigureClick} className={ classNames(styles.destination, { [styles.connected]: !!connection }) }>
        <div className={ styles.icon } style={{ backgroundImage:`url(${ icon })` }}></div>
        <div>
          <h1 className={ styles.name }>{ readableName }</h1>
          <span className={ styles.description }>
            { description }
          </span>
        </div>
        { connection
          ? this.renderScoreCount()
          : this.renderConnect() }
      </div>
    )
  }
}

export default Destination
