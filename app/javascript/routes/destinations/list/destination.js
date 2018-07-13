import React, { Component } from 'react'
import PropTypes from 'prop-types'
import classNames from 'classnames'
import styles from './destination.scss'
import { groupBy } from 'lodash'
import MaterialIcon from 'material-icons-react'
import Button from 'components/button'

class Destination extends Component {

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  onConnectClick = e => {
    e.preventDefault()
    if (this.needsUpgrade()) {
      return window.location = `/my-account`
    }
    const { name } = this.props.provider
    window.location = `/destinations/auth/${ name }`
  }
  onConfigureClick = e => {
    e.preventDefault()
    if (this.needsUpgrade()) {
      return window.location = `/my-account`
    }
    const { id, integration } = this.props.authorization

    if (id) {
      window.location = `/destinations/${ integration }/configure`
    }
  }
  needsUpgrade = () => {
    const { stripe_plan_id } = this.context.subscription
    const { provider: { name } } = this.props
    return (
      name !== 'segment' &&
      (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual')
    )
  }
  renderScoreCount = () => {
    const { connections } = this.props.authorization
    const activeConnections = connections.filter(c => c.active)
    const connectionsByScore = groupBy(activeConnections, 'score_id')
    const count = Object.keys(connectionsByScore).length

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
  renderUpgrade = () => {
    return (
      <div className={ styles.right }>
        <Button onClick={() => { window.location = `/my-account` }}>Upgrade plan for access</Button>
      </div>
    )
  }
  render() {
    const {
      authorization: {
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
        { this.needsUpgrade()
          ? this.renderUpgrade()
          : !!id
            ? this.renderScoreCount()
            : this.renderConnect() }
      </div>
    )
  }
}

export default Destination
