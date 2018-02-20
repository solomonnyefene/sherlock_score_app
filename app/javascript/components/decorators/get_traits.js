import React, { Component } from 'react'
import PropTypes from 'prop-types'

const getTraits =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      class GetTraits extends Component {
        static propTypes = {
          product: PropTypes.object.isRequired
        };

        state = {
          properties: null
        };

        componentWillMount() {
          this._getTraits();
        }

        _getTraits () {
          const { product } = this.props;
          const properties = product.getProperties();

          properties.load().then(() => this.setState({ properties }));
        }

        render() {
          if (!this.state.properties) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getTraits
