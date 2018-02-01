import React, { Component } from 'react';
import PropTypes from 'prop-types';

const getTenure =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      class GetTenure extends Component {
        state = {
          userTenure: null
        }

        componentWillMount() {
          this.getUsers();
        }

        getUsers = () => {
          let token = document.querySelector('[name=csrf-token]').getAttribute('content');

          fetch('/scores/1/tenure?limit=1000', {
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
          .then(({ users }) => {
            this.setState({ userTenure: users });
          });
        }
        render() {
          if (!this.state.userTenure) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getTenure;
