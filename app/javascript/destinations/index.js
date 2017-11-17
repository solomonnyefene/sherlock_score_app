import React, { Component } from 'react'
import styles from './index.scss'
import integrations from './providers'

import Heading from 'components/layout/heading'
import Button from 'components/button'
import { Link } from 'react-router-dom'
import Destination from './components/destination'

export default class Destinations extends Component {
  constructor(props) {
    super(props)
    this.state = {
      connections: []
    }
  }
  componentDidMount() {
    // @TODO Proper error handling.
    // Loads the products connections from API.
    fetch('/connections', {
      credentials: 'same-origin'
    })
    .then(response => response.json())
    .then(connections => this.setState({ connections }))
    .catch(e => alert(e.message))
  }
  render() {

    // Map the integrations to destination components.
    const destinations = integrations.map(i => {
      const connection = this.state.connections.find(c => c.provider === i.name) // Corresponding record?
      return <Destination {...i} {...connection} />
    })

    return (
      <div>
        <Heading>Destinations</Heading>
        <div className={ styles.content }>
          <div className={ styles.destinations }>
            { destinations }
          </div>
        </div>
      </div>
    )
  }
}
