import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { any, isNull, reduce } from 'underscore';
import { get } from 'util/request_helpers';
import { camelCase, isEmpty, map, pickBy, filter, mapKeys } from 'lodash';
import { isNullOrUndefined } from 'util';
import store, { cacheQueryResult } from './query/store'

const lookup = defaultProps => (
  ComposedComponent => (
    class Lookup extends Component {
      // Validate any key against query params
      static propTypes = {
        loader: PropTypes.oneOfType([
          PropTypes.func,
          PropTypes.string,
          PropTypes.element
        ]),
        transformer: PropTypes.func,
        query: function(prop, propName) {
          PropTypes.oneOfType([
            PropTypes.func,
            PropTypes.shape({
              score: PropTypes.object.isRequired,
              skip: PropTypes.boolean,
              updateKey: PropTypes.string,
              async: PropTypes.bool,
              path: PropTypes.oneOfType([
                PropTypes.string,
                PropTypes.func
              ]).isRequired,
              params: PropTypes.oneOfType([
                PropTypes.string,
                PropTypes.func
              ]),
              limit: PropTypes.number,
              offset: PropTypes.number,
              sortBy: PropTypes.string,
              sortDirection: PropTypes.oneOf([
                'ASC',
                'asc',
                'DESC',
                'desc'
              ])
            })
          ], prop)
        }
      }

      static defaultProps = defaultProps

      state = {
        loading: true,
        data: {}
      }

      async componentDidMount() {
        if (!this.props.skip) {
          await this._getResults()
        }
      }

      async componentWillReceiveProps (nextProps) {
        if (nextProps.updateKey !== this.props.updateKey) {
          await this._getResults()
        }
      }

      async _getResults () {
        const { score, loader, transformer, ...queries } = this.props
        const requiredQueries = pickBy(queries, q => !q.async)
        const asyncQueries = pickBy(queries, q => q.async)

        this.setState({ loading: true })

        // Start those async queries.
        Object.keys(asyncQueries).forEach(k => {
          this._getAsyncResult(asyncQueries[k])
        })

        // Handle the required queries
        const requiredResponses = await Promise.all(Object.keys(requiredQueries).map(async (key) => {
          const query = requiredQueries[key]
          const endpoint = this.computeEndpoint(query)
          if (!endpoint) {
            console.log('The `path` or `params` returned false, skipping query.')
            return null
          }

          const cachedResult = store[endpoint]
          if (cachedResult) {
            return cachedResult
          }

          const response = await get(endpoint)
          const data = reduce(response, (memo, value, key) => {
            memo[camelCase(key)] = value;
            return memo;
          }, {})

          this.setState(prevState => ({
            data: {
              ...prevState.data,
              [key]: data
            }
          }))
        }))

        this.setState({ loading: false })
      }

      async _getAsyncResult(query) {
        const endpoint = this.computeEndpoint(query)
        if (!endpoint) {
          console.log('The `path` or `params` returned false, skipping query.')
          return null
        }

        await new Promise(resolve => setTimeout(resolve, 10000))

        const cachedResult = store[endpoint]
        if (cachedResult) {
          return cachedResult
        }

        const response = get(endpoint)
        const data = reduce(response, (memo, value, key) => {
          memo[camelCase(key)] = value;
          return memo;
        }, {})

        this.setState(prevState => ({
          data: {
            ...prevState.data,
            asyncUsers: data
          }
        }))
      }

      computeEndpoint(query) {
        const { score } = this.props
        const {
          path, params, limit, offset, sortBy: by, sortDirection: order
        } = query

        const computedPath = typeof path === 'function' ? path(this.props) : path

        // Compute and build params
        const computedParams = typeof params === 'function' ? params(this.props) : params
        const setParams = pickBy({ limit, offset, by, order, ...computedParams }, val => !isNullOrUndefined(val))
        const queryParams = map(
          setParams,
          (val, name) => `${name}=${val}`
        )

        return `/scores/${ score.id }${ computedPath }?${ queryParams.join('&') }`;
      }

      /**
       *
       */
      get _endpoint () {
        const {
          score,
          path, params, limit, offset, sortBy: by, sortDirection: order
        } = this.props;

        const computedPath = typeof path === 'function' ? path(this.props) : path

        // Compute and build params
        const computedParams = typeof params === 'function' ? params(this.props) : params
        const setParams = pickBy({ limit, offset, by, order, ...computedParams }, val => !isNullOrUndefined(val))
        const queryParams = map(
          setParams,
          (val, name) => `${name}=${val}`
        )

        return `/scores/${ score.id }${ computedPath }?${ queryParams.join('&') }`;
      }

      get _total() {
        const { data: { total } } = this.state
        if(!total) {
          console.warn(`No total returned for the query: ${ id }`)
        }

        return total
      }

      get _perPage() {
        return this.state.limit
      }

      get _currentPage() {
        const { limit, offset } = this.state
        return Math.ceil((offset + limit) / limit)
      }

      get _totalPages() {
        const { limit, data: { total } } = this.state
        return Math.ceil(total / limit)
      }

      _resetResults () {
        this.setState({ data: {} });
      }

      _onSort = ({ sortBy, sortDirection, sorter, dataKey }) => {
        if(sorter) {
          // If a sorter is defined we don't send out a request. Instead, we sort the
          // results in place. We should probably do this for all sort calls...
          const sortedData = this.state.data[dataKey].sort(sorter)
          this.setState(prevState => ({ data: { ...prevState.data, [dataKey]: sortedData } }))
        } else {
          this.setState({ sortBy, sortDirection }, this._resetResults)
        }
      }

      _onPageChange = page => {
        this.setState(({ limit }) => ({ offset: (page * limit) - limit }), this._resetResults)
      }

      _updateParams = newParams => {
        this.setState(({ params }) => ({
          params: { ...params, ...newParams }
        }), this._resetResults)
      }

      render() {
        const { loading, data } = this.state
        const { skip, loader, transformer } = this.props

        if (skip) {
          return <ComposedComponent {...this.props} />
        }

        if (loading && loader) {
          return loader;
        }

        const rawData = {
          loading,
          data,
          /*helpers: {
            total: this._total,
            perPage: this._perPage,
            totalPages: this._totalPages,
            currentPage: this._currentPage,
            onSort: this._onSort,
            onPageChange: this._onPageChange,
            updateParams: this._updateParams,
            refetch: this._getResults
          }*/
        }

        const cookedData = transformer ? transformer(rawData) : rawData

        return <ComposedComponent {...this.props} queries={cookedData} />;
      }
    }
  )
);

export default lookup;
