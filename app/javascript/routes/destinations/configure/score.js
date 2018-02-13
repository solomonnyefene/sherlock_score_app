import React, { Component } from 'react'
import MaterialIcon from 'material-icons-react'
import Button from 'components/button'
import Toggle from 'react-toggle'
import styles from './index.scss'
import Slack from './slack'

class Score extends Component {
  createOrUpdateConnection = ({ active, config }) => {
    const { authorization, connection, score, refetch, } = this.props

    const method = !!connection ? 'PUT' : 'POST'

    fetch(`/products/${ score.get('product_id') }/scores/${ score.id }/connection_authorizations/${ authorization.integration }/connections/${ !!connection ? connection.id : '' }`, {
      method,
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        active,
        config: config || (connection && connection.config) || {}
      })
    })
      .then(r => r.json())
      .then(refetch)
      .catch(e => {
        console.error(e)
        alert(e.message)
      })
  }
  onToggle = (e) => this.createOrUpdateConnection({ active: e.target.checked })

  render () {
    const {
      provider,
      connection,
    } = this.props

    const active = !!connection ? connection.active : false
    const scoreName = 'Default Score'

    return (
      <div className={ styles.score }>
        <div className={ styles.header }>
          <h2>{ scoreName }</h2>
          <Toggle className={ styles.toggle } checked={active} onChange={this.onToggle} />
        </div>

        { provider.name === 'slack'
          && <Slack
                createOrUpdateConnection={this.createOrUpdateConnection}
                {...this.props} /> }

      </div>
    )
  }
}

export default Score
