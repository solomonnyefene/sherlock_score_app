import React, { Component } from 'react'
import { withRouter } from 'react-router-dom'
import PropTypes from 'prop-types'
import { noop, debounce, pick } from 'underscore'
import { graphql } from 'react-apollo'
import gql from 'graphql-tag'
import Filters from 'models/filters'
import style from './new.scss';

import EditableText from 'components/editable_text';
import Button from 'components/button';
import ScoreSlideout from 'views/score/edit/slideout';
import { ScoreContext } from './context'
import getTraits from '../components/decorators/get_traits';
import getEvents from '../components/decorators/get_events';

const LOOKBACK_TO_ENUM = {
  1: "ONE_DAY",
  7: "SEVEN_DAYS",
  30: "THIRTY_DAYS"
}
const ENUM_TO_LOOKBACK = {
  "ONE_DAY": 1,
  "SEVEN_DAYS": 7,
  "THIRTY_DAYS": 30
}

const QUERY = gql`
query Score($scoreId: Int!, $productId: Int!) {
  score(id: $scoreId) {
    id
    name
    lookback
    filter
    event_weights {
      id
      name
      weight
    }
  }
  events: all_events(product_id: $productId) {
    id
    name
  }
}
`

const MUTATION = gql`
mutation UpdateScore($id: Int!, $score: ScoreInput!) {
  updateScore(id: $id, score: $score) {
    id
    name
    lookback
    event_weights {
      id
      name
      weight
    }
  }
}
`

@withRouter
@getTraits()
@getEvents()
@graphql(QUERY, {
  options: props => ({
    fetchPolicy: 'cache-and-network',
    variables: {
      scoreId: parseInt(props.id),
      productId: props.product.id
    }
  })
})
@graphql(MUTATION, { name: "updateScore" })
export default class EditScore extends Component {

  static propTypes = {
    id: PropTypes.string.isRequired,
    product: PropTypes.object.isRequired,
  }

  constructor(props) {
    super(props)

    const  { data:  { score } } = props
    this.state = {
      name: (score && score.name) || '',
      lookback: (score && ENUM_TO_LOOKBACK[score.lookback]) || 7,
      event_weights: (score && score.event_weights) || [],
      filter: new Filters.parse({ scope: 'user', type: 'and', operands: [] }, props.product),
      updateName: this.updateName,
      updateLookback: this.updateLookback,
      addWeightedEvent: this.addWeightedEvent,
      removeWeightedEvent: this.removeWeightedEvent,
      updateWeightedEvent: this.updateWeightedEvent
    }
  }

  componentDidMount() {
    this._debounceUpdate = debounce(() => {
      this.forceUpdate()
      //this.state.filter.validate()
    }, 500)
    this.state.filter.on('change', this._debounceUpdate)
    this.state.filter.on('treeChanged', this._debounceUpdate)
  }

  componentWillUnmount () {
    this.state.filter.off('change', this._debounceUpdate);
    this.state.filter.off('treeChanged', this._debounceUpdate);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.data.networkStatus === this.props.data.networkStatus) {
      return
    }

    switch (this.props.data.networkStatus) {
      case 7:
        const { score } = this.props.data
        this.state.filter.off('change', this._debounceUpdate);
        this.state.filter.off('treeChanged', this._debounceUpdate);
        this.setState({
          ...score,
          lookback: ENUM_TO_LOOKBACK[score.lookback],
          filter: new Filters.parse(!!score.filter ? JSON.parse(score.filter) : { scope: 'user', type: 'and', operands: [] }, this.props.product)
        }, () => {
          this.state.filter.on('change', this._debounceUpdate)
          this.state.filter.on('treeChanged', this._debounceUpdate)
        })
        return
      case 8:
        console.error('[EditScore] ', this.props.data.error.message)
        alert("this.props.data.error.message")
        return
    }
  }

  updateName = name => this.setState({ name })
  updateLookback = lookback => this.setState({ lookback })
  addWeightedEvent = e => this.setState(prev => ({ ...prev, event_weights: [...prev.event_weights, e] }))
  removeWeightedEvent = e => this.setState(prev => {
    const removed = prev.event_weights.filter(w => w.id !== e.id)
    return { ...prev, event_weights: removed }
  })
  updateWeightedEvent = (id, weight) => this.setState(prev => {
    const event_weights = JSON.parse(JSON.stringify(prev.event_weights))
    const eventIndex = event_weights.findIndex(e => e.id === id)
    if (eventIndex === -1) {
      return false
    }

    event_weights[eventIndex].weight = weight
    return { event_weights }
  })

  onSave = () => this.props.updateScore({
      variables: {
        id: parseInt(this.props.id),
        score: {
          name: this.state.name,
          lookback: LOOKBACK_TO_ENUM[this.state.lookback],
          event_weights: this.state.event_weights.map(e => pick(e, ["id", "weight"])),
          filter: this.state.filter.getOperandLength() !== 0 ? JSON.stringify(this.state.filter.toJSON()) : null
        }
      }
    })
    .then(() => {
      this.props.history.push("/dashboard")
    })
    .catch(e => {
      console.error('[Score > New] ', e)
      alert(e.message)
    })

  render () {
    const { loading, error, score, events } = this.props.data

    // Handle loading and errors.
    if (loading) {
      return "Loading..."
    } else if (error) {
      alert(error.message)
      window.location.reload
    }
    return (
      <ScoreContext.Provider value={this.state}>
        <div className={ style.container }>
          <div className={ style.fixedContainer }>
            <div className={ style.header }>
              <EditableText onChange={this.updateName} text={this.state.name} />
              <div className={ style.buttonContainer }>
                <Button to="/dashboard" className={ style.cancel }>Cancel</Button>
                <Button onClick={this.onSave} className={ style.save }>Update Score</Button>
              </div>
            </div>
          </div>
          <div className={ style.sliders }>
              <ScoreSlideout
                events={events} />
          </div>
        </div>
      </ScoreContext.Provider>
    )
  }
}
