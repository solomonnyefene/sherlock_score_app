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
  constructor(props) {
    super(props)

    this.handleCancel = this.handleCancel.bind(this)
    this.handlePrevStep = this.handlePrevStep.bind(this)
    this.handleNextStep = this.handleNextStep.bind(this)
    this.handleSave = this.handleSave.bind(this)
    this.handleSegmentsListChange = this.handleSegmentsListChange.bind(this)
    this.renderStep1 = this.renderStep1.bind(this)
    this.renderStep2 = this.renderStep2.bind(this)
    this.handleChannelSelect = this.handleChannelSelect.bind(this)
    this.handleAddChannel = this.handleAddChannel.bind(this)
  }
  componentWillMount() {
    mountSlackReactions(this.props.scoreId)
    this.props.hub.emit(FETCH_SLACK_CHANNELS)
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
    this.props.hub.emit(SAVE_CONFIGURATION, this.props.scoreId)
  }
  handleSegmentsListChange(e) {
    this.props.hub.emit(FORM_QUANTILES_UPDATE, {
      scoreId: this.props.scoreId,
      quantile: parseInt(e.target.name),
      type: e.target.checked ? 'add' : 'remove'
    })
  }
  handleChannelSelect(e) {
    this.props.hub.emit(CHANNEL_SELECT_CHANGE, e.target.value)
  }
  handleAddChannel(channel) {
    this.props.hub.emit(ADD_CHANNEL)
  }
  renderStep1() {
    const { scoreId, store } = this.props
    console.log(store)
    const { quantiles } = store.connection.ui.configure[scoreId].formState
    console.log(quantiles)
    return (
      <div className={ configureStyles.stepContainer }>
        <p>What segments do you want to send to Slack?</p>
        <div className={ configureStyles.segmentList }>
          { SEGMENTS.map(s => (
            <div className={ configureStyles.segment }>
              <input
                onChange={ this.handleSegmentsListChange }
                checked={ !!quantiles.find(q => q === s.quantile) }
                name={ s.quantile }
                type="checkbox" />
              <label htmlFor={ s.quantile }>{ s.name }</label>
            </div>
          )) }
        </div>
      </div>
    )
  }
  renderStep2() {
    const { formState } = this.props.store.connection.ui.configure[this.props.scoreId]
    const currentProductId = this.props.store.product.currentProductId
    const channels = this.props.store.connection.data.slackChannels.byProductId[currentProductId]

    const channelList = formState.channels.map(c => <div>{ c.name }</div>)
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
    const { formState } = this.props.store.connection.ui.configure[scoreId]
    const step = formState.step

    return [
      <div className={ styles.options }>
      { step === 1 && this.renderStep1() }
      { step === 2 && this.renderStep2() }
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
