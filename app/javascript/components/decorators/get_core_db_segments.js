import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { get } from 'util/request_helpers';

const getCoreDBSegments = ({ loader = null } = {}) =>
  ComposedComponent =>
    class GetSegments extends Component {
      static propTypes = {
        product: PropTypes.object.isRequired
      }

      state = {
        segments: null
      }

      componentWillMount () {
        this.getSegments();
      }

      getSegments = () => {
        const { product } = this.props;

        get(`/products/${product.id}/segments`, (filters = []) => {
          const segments = filters.map(filter => ({
            name: filter.name,
            key: filter.id
          }))

          this.setState({ segments });
        });
      }

      render() {
        if (!this.state.segments) {
          return loader;
        }

        return <ComposedComponent {...this.props} {...this.state}/>
      }
    }

export default getCoreDBSegments;
