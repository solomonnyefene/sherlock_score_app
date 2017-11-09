import React, { Component } from 'react'
import styles from './index.scss'
import integrations from './integrations'

import Heading from 'components/layout/heading'
import { Link } from 'react-router-dom'
import MaterialIcon from 'material-icons-react'


// @TODO some logic to link to connect or configure depending
// on the state.
const Destination = ({ id, name, description, icon }) =>
<div key={id} onClick={() => { window.location = `/destinations/${ id }/connect` }} className={ styles.destination }>
  <div className={ styles.icon } style={{ backgroundImage:`url(${ icon })` }}></div>
  <div>
    <h1 className={ styles.name }>{ name }</h1>
    <span className={ styles.description }>
      { description }
    </span>
  </div>
  <div className={ styles.right }>
    <div className={ styles.circle } />
    <span className={ styles.count }>
      1 score profile synced
    </span>
    <span className={ styles.arrow }>
      <MaterialIcon icon="keyboard_arrow_right" size={48} />
    </span>
  </div>
</div>

export default class Destinations extends Component {
  render() {

    // Map the integrations to destination components.
    const destinations = integrations.map(i => <Destination {...i} />)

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
