import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Loading from 'components/loading';
import { graphql } from 'react-apollo';
import EmptyState from 'components/empty_state';
import {
  APOLLO_LOADING, APOLLO_SET_VARIABLES, APOLLO_FETCH_MORE, APOLLO_REFETCH,
  APOLLO_POLL, APOLLO_READY, APOLLO_ERROR
} from 'constants/apollo';

const ERROR_HEADLINE = 'Error';

const withApollo = (query, { options, loading }) => (
  MyComponent => (
    @graphql(query, { options })
    class WrappedComponent extends Component {
      static propTypes = {
        data: PropTypes.object.isRequired,
        error: PropTypes.string.isRequired,
      };

      render () {
        const { data, error } = this.props;

        switch (data.networkStatus) {
          case APOLLO_LOADING:
          case APOLLO_SET_VARIABLES:
          case APOLLO_FETCH_MORE:
          case APOLLO_REFETCH:
          case APOLLO_POLL:
            return loading ? loading() : <Loading />;
          case APOLLO_READY:
            return <MyComponent {...this.props} />;
          case APOLLO_ERROR:
            console.error(error);

            return (
              <EmptyState
                headline={ERROR_HEADLINE}
                description={error}
              />
            );
          default:
            return null;
        }
      }
    }
  )
);

export default withApollo;
