import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Loading from 'components/loading';
import { graphql } from 'react-apollo';
import {
  APOLLO_LOADING, APOLLO_SET_VARIABLES, APOLLO_FETCH_MORE, APOLLO_REFETCH,
  APOLLO_POLL, APOLLO_READY, APOLLO_ERROR
} from 'constants/apollo';

const ERROR_HEADLINE = 'Error';

const withApollo = (query, { options }) => (
  MyComponent => (
    @graphql(query, { options })
    class WrappedComponent extends Component {
      static propTypes = {
        data: PropTypes.object.isRequired,
        error: PropTypes.object.isRequired,
      };

      render () {
        const { data, error } = this.props;

        switch (data.networkStatus) {
          case APOLLO_LOADING:
          case APOLLO_SET_VARIABLES:
          case APOLLO_FETCH_MORE:
          case APOLLO_REFETCH:
          case APOLLO_POLL:
            return <Loading />;
          case APOLLO_READY:
            return <MyComponent {...this.props} />;
          case APOLLO_ERROR:
            const errors = error.graphQLErrors.map({ message } => message).join('; ')
            console.error(errors);

            return (
              <EmptyState
                headline={ERROR_HEADLINE}
                description={errors}
              />
            );
          default:
            return null;
        }
      }
    )
  )
};

export default withApollo;
