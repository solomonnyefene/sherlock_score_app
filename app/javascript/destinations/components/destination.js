import React, { Component } from 'react'
import styles from './destination.scss'

import MaterialIcon from 'material-icons-react'

class Destination extends Component {
  constructor(props) {
    super(props)

    this.onClick = this.onClick.bind(this)
    this.renderScoreCount = this.renderScoreCount.bind(this)
    this.renderConnect = this.renderConnect.bind(this)
  }
  /**
   * Redirects to either the Auth endpoint or the configuration
   * endpoints depending on an existing connection record for
   * this provider.
   */
  onClick(e) {
    e.preventDefault()
    const { id, provider } = this.props
    if (id) {
      window.location = `/destinations/${ provider }/configure`
    } else {
      window.location = `/destinations/auth/${ provider }`
    }
  }
  renderScoreCount() {
    const { monitored_segment_count } = this.props
    return (
      <div className={ styles.right }>
        <div className={ styles.circle } />
        <span className={ styles.count }>
        <i>{ monitored_segment_count } score profile synced</i>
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
      <i>Connect { readableName }</i>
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
      <div key={id} onClick={this.onClick} className={ styles.destination }>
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
