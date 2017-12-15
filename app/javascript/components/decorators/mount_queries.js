import React, { Component } from 'react'
import PropTypes from 'prop-types'
import queryMount from 'query/mount'

const mountQueries =
  queries =>
    ComposedComponent =>
      class MountQueries extends Component {
        static propTypes = {
          product: PropTypes.object.isRequired
        }

        componentWillMount() {
          const { product } = this.props
          queries.forEach(([name, type]) => queryMount(name, type, product))
        }

        render() {
          return <ComposedComponent {...this.props}/>
        }
      }

export default mountQueries
