import React, { Component } from 'react'
import PropTypes from 'prop-types'

const getProperties =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      class GetProperties extends Component {
        static propTypes = {
          product: PropTypes.object.isRequired
        }

        state = {
          properties: null
        }

        componentWillMount() {
          this.getProperties()
        }

        getProperties = () => {
          const { product } = this.props
          const properties = product.getProperties()
          properties.load({
            headers: {
              'Authorization': product.getQueryAuth()
            }
          })
            .then(() => this.setState({
              properties
            }))
        }
        render() {
          if (!this.state.properties) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getProperties
