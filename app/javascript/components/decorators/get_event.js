import React, { Component } from 'react';
import PropTypes from 'prop-types';

const getEvent =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      class getEvent extends Component {
        state = {
          event: null
        }

        componentWillMount() {
          this.getActivity()
        }

        getActivity = () => {
          const { id } = this.props;
          let token = document.querySelector('[name=csrf-token]').getAttribute('content');

          fetch(`/scores/1/event/${id}`, {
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
          .then(({ event }) => {
            this.setState({ event });
          });
        }
        render() {
          if (!this.state.event) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getEvent;
