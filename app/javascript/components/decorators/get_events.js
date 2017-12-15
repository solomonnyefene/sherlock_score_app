import React, { Component } from 'react'
import PropTypes from 'prop-types'

const getEvents =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      class GetEvents extends Component {
        static propTypes = {
          product: PropTypes.object.isRequired
        }

        state = {
          events: null
        }

        componentWillMount() {
          this.getEvents()
        }

        getEvents = () => {
          const { product } = this.props
          const events = product.getEvents()
          events.load({
            headers: {
              'Authorization': product.getQueryAuth()
            }
          })
            .then(() => this.setState({
              events
            }))
        }
        render() {
          if (!this.state.events) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getEvents
