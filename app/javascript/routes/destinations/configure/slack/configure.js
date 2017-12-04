import React, { Component } from 'react'
import Button from 'components/button'
import styles from '../index.scss'
import configureStyles from './configure.scss'
import { CANCEL_CONFIGURATION } from 'modules/connection/reactions/base'
import mountSlackReactions, {
  PREV_STEP, NEXT_STEP, FETCH_SLACK_CHANNELS
} from 'modules/connection/reactions/slack'

class Configure extends Component {
  constructor(props) {
    super(props)

    this.handleCancel = this.handleCancel.bind(this)
    this.handlePrevStep = this.handlePrevStep.bind(this)
    this.handleNextStep = this.handleNextStep.bind(this)
    this.handleSave = this.handleSave.bind(this)
  }
  componentWillMount() {
    mountSlackReactions()
    this.props.hub.emit(FETCH_SLACK_CHANNELS)
    // @TODO Load slack channels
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

  }
  renderStep1() {
    const quantilesForThisScore = [
      { name: 'In Danger', quantile: 1 },
      { name: 'Unengaged', quantile: 2 },
      { name: 'Passive', quantile: 3 },
      { name: 'Engaged', quantile: 4 },
      { name: 'Highly Engaged', quantile: 5 }
    ]
    return (
      <div className={ configureStyles.stepContainer }>
        <p>What segments do you want to send to Slack?</p>
        <div className={ configureStyles.segmentList }>
          { quantilesForThisScore.map(q => (
            <div className={ configureStyles.segment }>
              <input
              name={ q.name }
              type="checkbox" />
              <label for={ q.name }>{ q.name }</label>
            </div>
          )) }
        </div>
      </div>
    )
  }
  renderStep2() {
    return (
      <div className={ configureStyles.stepContainer }>
        <p>Which channels do you want these segments sent to?</p>
        <ul className={ configureStyles.channelList} >
          <li>#Sales</li>
        </ul>
        <a>+ Add Channel</a>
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
        { step === 2 && <Button onClick={ this.handl }>Save</Button> }
      </div>
    ]
  }
}

export default Configure
