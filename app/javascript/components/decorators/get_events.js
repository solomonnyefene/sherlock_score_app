import React, { Component } from 'react'

const getEvents = ({ loader = null }) => ComposedComponent => {
  class GetEvents extends Component {
    state = {
      events: null
    }

    componentWillMount() {
      this.getEvents()
    }

    getEvents = () => {
      const { product } = this.props
      const events = product.getEvents()
      events.load()
        .then(() => this.setState({
          events
        }))
    }
    render() {
      if (!this.state.events) {
        return loader
      }

      return <ComposedComponent {...this.props} events={this.state.event}/>
    }
  }

  return GetEvents
}

export default getEvents
