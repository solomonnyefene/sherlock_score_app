import React, { Component } from 'react'
import PropTypes from 'prop-types'

const getRequestConfig = token => ({
  method: 'GET',
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': token
  }
});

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
        const token = document.querySelector('[name=csrf-token]').getAttribute('content');

        window.fetch(`/products/${product.id}/segments`, getRequestConfig(token))
          .then(response => response.json())
          .then((filters = []) => {
            const segments = filters.map(filter => ({
              name: filter.name,
              key: filter.id
            }))

            this.setState({ segments });
          }
        );
      }

      render() {
        if (!this.state.segments) {
          return loader;
        }

        return <ComposedComponent {...this.props} {...this.state}/>
      }
    }

export default getCoreDBSegments;
