import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { any, isNull, reduce } from 'underscore';
import { get } from 'util/request_helpers';
import { camelCase } from 'lodash';

const lookup = ({ loader = null, path = '/', limit: initialLimit = 50, offset: initialOffset = 0, id = null, sortDirection: initialSortDirection, sortBy: initialSortBy } = {}) => (
  ComposedComponent => (
    class Lookup extends Component {
      state = {
        limit: initialLimit,
        offset: initialOffset,
        sortBy: initialSortBy,
        sortDirection: initialSortDirection,
        data: null
      };

      static propTypes = {
        score: PropTypes.object.isRequired
      };

      get endpoint() {
        const { score } = this.props;
        const { limit, offset, sortBy, sortDirection} = this.state
        const computedPath = typeof path === 'function' ? path(this.props) : path

        return `/scores/${ score.id }${ computedPath }?limit=${ limit }&offset=${ offset }&order=${ sortDirection }&by=${ sortBy }`
      }

      get total() {
        const { data: { total } } = this.state
        if(!total) {
          console.warn(`No total returned for the query: ${ id }`)
        }

        return total
      }

      get perPage() {
        return this.state.limit
      }

      get currentPage() {
        const { limit, offset } = this.state
        return Math.ceil((offset + limit) / limit)
      }

      get totalPages() {
        const { limit, data: { total } } = this.state
        return Math.ceil(total / limit)
      }

      getResults = () => {
        const { score } = this.props;

        get(this.endpoint, response => {
          const newState = reduce(response, (memo, value, key) => {
            memo[camelCase(key)] = value;
            return memo;
          }, {});

          this.setState({ data: newState });
        })
      }

      componentDidMount() {
        this.getResults()
      }

      onSort = ({ sortBy, sortDirection }) => {
        this.setState({ sortBy, sortDirection }, this.getResults)
      }

      onPageChange = page => {
        this.setState(({ limit }) => ({ offset: (page * limit) - limit }), this.getResults)
      }

      render() {
        if (!this.state.data) {
          return loader;
        }

        const helpers = {
          total: this.total,
          perPage: this.perPage,
          totalPages: this.totalPages,
          currentPage: this.currentPage,
          onSort: this.onSort,
          onPageChange: this.onPageChange
        }

        return <ComposedComponent {...this.props} {...this.state} {...this.state.data} {...helpers}/>;
      }
    }
  )
);

export default lookup;
