import React, { Component } from 'react'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import MaterialIcon from 'material-icons-react'
import withStore from 'higher_orders/with_store'
import connectSegmentStore from 'modules/connections/connect/segment_store'
import { UPDATE_WRITE_KEY } from 'modules/connections/connect/segment_reactions'
import styles from './segment.scss'

class ConnectSegment extends Component {
  constructor(props) {
    super(props)

    this.onSave = this.onSave.bind(this)
  }
  onWriteKey(e) {
    connectSegmentStore.emit(UPDATE_WRITE_KEY, e.target.value).now
  }
  onSave() {
    const { history, provider, connectSegmentStoreData } = this.props
    const { writeKey } = connectSegmentStoreData
    window.location = `/destinations/auth/${ provider }/callback?write_key=${ writeKey }`
  }
  render() {
    const {
      provider,
      connectSegmentStoreData: {
        allProviders,
        writeKey
      }
    } = this.props

    const { readableName, description } = allProviders.find(p => p.name === provider)

    return (
      <div>
        <Heading><Link to="/destinations">Destinations</Link> / Connect to { readableName }</Heading>
        <div className={ styles.content }>
          <div className={ styles.card }>
            <span className={ styles.description }>
              To send Sherlock data back to Segment enter your write key.
            </span>
            <input
              value={ writeKey }
              onChange={this.onWriteKey}
              className={ styles.writeKey }
              placeholder="Enter Segment write key" type="text" />
            <Button onClick={this.onSave} className={ styles.connectButton }>
              Connect to Segment
            </Button>
          </div>
        </div>
      </div>
    )
  }
}

export default withStore({ connectSegmentStore })(ConnectSegment)
