import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { get } from 'util/request_helpers';

const getSegment =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      class GetSegment extends Component {
        static propTypes = {
          product: PropTypes.object.isRequired,
          id: PropTypes.string.isRequired
        };

        state = {
          segment: null
        };

        componentWillMount() {
          if (this._isDefaultSegment()) {
            return
          }

          this._getSegment();
        }

        _getSegment () {
          const { product, id } = this.props;

          get(`/products/${product.id}/segments/${id}`, segment => {
            this.setState({ segment });
          });
        }

        _isDefaultSegment() {
          return this.props.segmentType === 'default'
        }

        render() {
          if (!this.state.segment && !this._isDefaultSegment()){
            return loader;
          }

          return <ComposedComponent {...this.props} {...this.state}/>;
        }
      }

export default getSegment;
