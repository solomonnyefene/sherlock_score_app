import React, { Component } from 'react'
import PropTypes from 'prop-types'
import queryMount from 'query/mount'

const mountQuery =
  (name, type) =>
    ComposedComponent =>
      class MountQueries extends Component {
        static propTypes = {
          product: PropTypes.object.isRequired
        }

        componentWillMount() {
          const { product } = this.props
          queryMount(name, type, product)
        }

        render() {
          return <ComposedComponent {...this.props}/>
        }
      }

export default mountQuery
