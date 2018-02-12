import React, { Component } from 'react'
import Button from 'components/button'
import styles from '../index.scss'
import configureStyles from './configure.scss'
import { SAVE_CONFIGURATION, CANCEL_CONFIGURATION } from 'modules/connection/reactions/base'
import mountSlackReactions, {
  PREV_STEP, NEXT_STEP, FORM_QUANTILES_UPDATE,
  FETCH_SLACK_CHANNELS, ADD_CHANNEL, CHANNEL_SELECT_CHANGE
} from 'modules/connection/reactions/slack'

const SEGMENTS = [
  { name: 'In Danger', quantile: 1 },
  { name: 'Unengaged', quantile: 2 },
  { name: 'Passive', quantile: 3 },
  { name: 'Engaged', quantile: 4 },
  { name: 'Highly Engaged', quantile: 5 }
]

class Configure extends Component {
  state = {

  }
  constructor(props) {
    super(props)

    this.handleCancel = this.handleCancel.bind(this)
    this.handlePrevStep = this.handlePrevStep.bind(this)
    this.handleNextStep = this.handleNextStep.bind(this)
    this.handleSave = this.handleSave.bind(this)
    this.handleSegmentsListChange = this.handleSegmentsListChange.bind(this)
    this.handleChannelSelect = this.handleChannelSelect.bind(this)
    this.handleAddChannel = this.handleAddChannel.bind(this)
  }

  handleCancel() {
    this.props.hub.emit(CANCEL_CONFIGURATION, this.props.scoreId)
  }
  handlePrevStep() {
    this.props.hub.emit(PREV_STEP, this.props.scoreId)
  }
  handleNextStep() {
    this.props.hub.emit(NEXT_STEP, this.props.scoreId)
  }
  handleSave() {
    this.props.hub.emit(SAVE_CONFIGURATION, {
      scoreId: this.props.scoreId,
      connectionId: this.props.connectionId
    })
  }
  handleSegmentsListChange(e) {
    this.props.hub.emit(FORM_QUANTILES_UPDATE, parseInt(e.target.value))
  }
  handleChannelSelect(e) {
    this.props.hub.emit(CHANNEL_SELECT_CHANGE, e.target.value)
  }
  handleAddChannel(channel) {
    this.props.hub.emit(ADD_CHANNEL)
  }
  renderSelectChannels = () => {
    const { formState } = this.props.store.connection.ui.configure[this.props.scoreId]
    const currentProductId = this.props.store.product.currentProductId
    const channels = this.props.store.connection.data.slackChannels.byProductId[currentProductId]

    const channelList = formState.channels.map(c => <div className={ configureStyles.channel }>{ c.name }</div>)
    return (
      <div className={ configureStyles.stepContainer }>
        <p>Which channels do you want these segments sent to?</p>
        <div className={ configureStyles.channelList} >
          { channelList }
          <div class={ configureStyles.selector }>
            <select value={formState.__selectedChannelId} onChange={ this.handleChannelSelect }>
              { channels.map(c => <option value={c.id}>{ c.name }</option>) }
            </select>
            <a onClick={ this.handleAddChannel }>Add</a>
          </div>
        </div>
      </div>
    )
  }
  render () {
    const scoreId = this.props.scoreId

    return [
      <div className={ styles.options }>
      { this.renderSelectChannels() }
      </div>,
      <div className={ styles.footer }>
        <Button onClick={ this.handleCancel }>Cancel</Button>
        { step === 2 && <Button onClick={ this.handlePrevStep }>Prev Step</Button> }
        { step === 1 && <Button onClick={ this.handleNextStep }>Next Step</Button> }
        { step === 2 && <Button onClick={ this.handleSave }>Save</Button> }
      </div>
    ]
  }
}

export default Configure
