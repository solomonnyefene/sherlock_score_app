import React, { Component } from 'react';
import PropTypes from 'prop-types';

const LABELS = ['Most Engaged', 'Engaged', 'Passive', 'Least Engaged'];

const getSegments =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      class GetSegments extends Component {
        state = {
          segments: null
        }

        componentWillMount() {
          this.getSegments()
        }

        getSegments = () => {
          let token = document.querySelector('[name=csrf-token]').getAttribute('content');

          fetch('/scores/1/segments', {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
              'X-CSRF-Token': token
            },
            credentials: 'same-origin'
          }).then(results => {
            return results.json();
          })
          .then(({ data }) => {
            let segments = data.map((segment, index) => {
              return [
                LABELS[index],
                segment.count,
                segment.average
              ]
            });

            this.setState({ segments });
          });
        }
        render() {
          if (!this.state.segments) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getSegments;
