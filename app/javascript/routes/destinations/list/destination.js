import React, { Component } from 'react'
import classNames from 'classnames'
import styles from './destination.scss'
import { groupBy } from 'lodash'
import MaterialIcon from 'material-icons-react'
import Button from 'components/button'

class Destination extends Component {
  onConnectClick = e => {
    e.preventDefault()
    const { name } = this.props.provider
    window.location = `/destinations/auth/${ name }`
  }
  onConfigureClick = e => {
    e.preventDefault()
    const { id, integration } = this.props.connection

    if (id) {
      window.location = `/destinations/${ integration }/configure`
    }
  }
  renderScoreCount = () => {
    const { configs } = this.props.connection
    const configsByScore = groupBy(configs, 'score_id')
    const count = Object.keys(configsByScore).length

    return (
      <div className={ styles.right }>
        <div className={ styles.circle } />
        <span className={ styles.count }>
          { count } score profiles synced
        </span>
        <span className={ styles.arrow }>
          <MaterialIcon icon="keyboard_arrow_right" size={48} />
        </span>
      </div>
    )
  }
  renderConnect = () => {
    const { readableName } = this.props.provider
    return (
      <div className={ styles.right }>
        <Button onClick={this.onConnectClick}>Connect { readableName }</Button>
      </div>
    )
  }
  render() {
    const {
      connection: {
        id
      },
      provider: {
        name,
        icon,
        readableName,
        description
      }
    } = this.props

    return (
      <div key={name} onClick={this.onConfigureClick} className={ classNames(styles.destination, { [styles.connected]: !!id }) }>
        <div className={ styles.icon } style={{ backgroundImage:`url(${ icon })` }}></div>
        <div>
          <h1 className={ styles.name }>{ readableName }</h1>
          <span className={ styles.description }>
            { description }
          </span>
        </div>
        { !!id
          ? this.renderScoreCount()
          : this.renderConnect() }
      </div>
    )
  }
}

export default Destination
