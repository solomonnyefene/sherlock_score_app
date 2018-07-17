import React, { Component } from 'react'
import cx from 'classnames'
import { Link, withRouter } from 'react-router-dom'
import PropTypes from 'prop-types'
import { debounce, pick } from 'underscore'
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

const QUERY = gql`
query Events($productId: Int!) {
  events: all_events(product_id: $productId) {
    id
    name
  }
}
`

const MUTATION = gql`
mutation CreateScore($productId: Int!, $score: ScoreInput!) {
  createScore(product_id: $productId, score: $score) {
    id
    name
    lookback
  }
}
`

@withRouter
@getTraits()
@getEvents()
@graphql(QUERY, { options: props => ({ variables: { productId: props.product.id  } }) })
@graphql(MUTATION, { name: "createScore" })
export default class NewScore extends Component {

  static propTypes = {
    product: PropTypes.object,
  }

  constructor(props) {
    super(props)

    this.state = {
      name: 'New Score Profile',
      showFilter: false,
      lookback: 7,
      event_weights: [],
      filter: new Filters.parse({ scope: 'user', type: 'and', operands: [] }, props.product),
      updateShowFilter: this.updateShowFilter,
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

  updateShowFilter = showFilter => this.setState({ showFilter })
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

  onSave = () => {
    if (this.state.showFilter && !this.state.filter.isValid()) {
      this.state.filter.validate()
      return
    }

    // Call mutation
    this.props.createScore({
      variables: {
        productId: this.props.product.id,
        score: {
          name: this.state.name,
          lookback: LOOKBACK_TO_ENUM[this.state.lookback],
          event_weights: this.state.event_weights.map(e => pick(e, ["id", "weight"])),
          filter: this.state.showFilter ? JSON.stringify(this.state.filter.toJSON()) : null
        }
      }
    })
    .then(result => {
      this.props.history.push("/dashboard")
    })
    .catch(e => {
      console.error('[Score > New] ', e)
      alert(e.message)
    })
  }

  render () {
    const { loading, error, events } = this.props.data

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
              <Link to="/dashboard" className={ cx(StyleSheet.button, style.cancel) }>Cancel</Link>
              <a onClick={this.onSave} className={ cx(StyleSheet.button, style.save) }>Create Score</a>
              </div>
            </div>
          </div>
          <div className={ style.sliders }>
            <ScoreSlideout
              events={events}
            />
          </div>
        </div>
      </ScoreContext.Provider>
    )
  }
}
