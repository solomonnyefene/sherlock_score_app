import React, { Component } from 'react'
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import classNames from 'classnames'
import styles from './destination.module.scss'
import { groupBy } from 'lodash'
import MaterialIcon from 'material-icons-react'
import Button from 'components/button'
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
export default class Destination extends Component {

  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  onConnectClick = e => {
    e.preventDefault()

    const { name } = this.props.provider
    window.location = `/destinations/auth/${ name }`
  }

  onConfigureClick = e => {
    e.preventDefault()

    const { authorization: { id, integration }, scoresStore } = this.props;

    if (id) {
      window.location = `/scores/${scoresStore.currentScoreId}/destinations/${ integration }/configure`
    }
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
    } = this.props;

    return (
      <div key={name} onClick={this.onConfigureClick} className={ classNames(styles.destination, { [styles.connected]: !!id }) }>
        <div className={ styles.icon } style={{ backgroundImage:`url(${ icon })` }}></div>
        <div>
          <h1 className={ styles.name }>{ readableName }</h1>
          <span className={ styles.description }>
            { description }
          </span>
        </div>
        { !!id ? this.renderScoreCount() : this.renderConnect() }
      </div>
    )
  }
}
