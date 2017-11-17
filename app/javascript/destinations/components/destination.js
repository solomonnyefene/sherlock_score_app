import React, { Component } from 'react'
import classNames from 'classnames'
import styles from './destination.scss'

import MaterialIcon from 'material-icons-react'
import Button from 'components/Button'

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
    const { id, name } = this.props
    window.location = `/destinations/auth/${ name }`
  }
  onConfigureClick(e) {
    e.preventDefault()
    const { id, provider } = this.props

    if (id) {
      window.location = `/destinations/${ provider }/configure`
    }
  }
  renderScoreCount() {
    const { monitored_segment_count } = this.props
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
    const { readableName } = this.props
    return (
      <div className={ styles.right }>
        <Button onClick={this.onConnectClick}>Connect { readableName }</Button>
      </div>
    )
  }
  render() {
    const {
      id,
      icon,
      readableName,
      description
    } = this.props
    return (
      <div key={id} onClick={this.onConfigureClick} className={ classNames(styles.destination, { [styles.connected]: !!id }) }>
        <div className={ styles.icon } style={{ backgroundImage:`url(${ icon })` }}></div>
        <div>
          <h1 className={ styles.name }>{ readableName }</h1>
          <span className={ styles.description }>
            { description }
          </span>
        </div>
        { id
          ? this.renderScoreCount()
          : this.renderConnect() }
      </div>
    )
  }
}

export default Destination
