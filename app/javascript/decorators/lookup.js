import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { any, isNull, reduce } from 'underscore';
import { get } from 'util/request_helpers';
import { camelCase, isEmpty, map, pickBy, filter, mapKeys, omit } from 'lodash';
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
        queries: PropTypes.shape({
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
        })
      }

      static defaultProps = defaultProps

      constructor(props) {
        super(props)

        this.state = {
          loading: true,
          data: {},
          helpers: {},
          queries: defaultProps.queries
        }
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

      async _getResults (id) {
        const { queries } = this.state
        const { score, loader, transformer } = this.props

        if (id) {
          const query = queries[id]
          if (query.async) {
            return this._getAsyncResult(queries[id])
          }

          this.setState({ loading: true })
          await this._getAsyncResult(queries[id])
          return this.setState({ loading: false })
        }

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
          const { limit, offset } = query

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
            data,
            helpers: {
              ...prevState.helpers,
              [key]: {
                ...prevState.helpers[key],
                perPage: limit,
                offset: offset,
                currentPage: Math.ceil((offset + limit) / limit),
                totalPages: data.total && Math.ceil(data.total / limit),
                ...data,
                onSort: this._onSort(key),
                onPageChange: this._onPageChange(key),
                updateParams: this._updateParams(key),
                refetch: () => this._getResults(key)
              }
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

      _resetResults () {
        this.setState({ data: {} });
      }

      _onSort = id => ({ sortBy, sortDirection }) => {
        this.setState(prevState => ({
          queries: {
            ...prevState.queries,
            [id]: {
              ...prevState.queries[id],
              sortBy,
              sortDirection
            }
          }
        }), () => this._getResults(id))
      }

      _onPageChange = id => page => {
        this.setState(prevState => ({
          queries: {
            ...prevState.queries,
            [id]: {
              ...prevState.queries[id],
              offset: (page * prevState.queries[id].limit) - prevState.queries[id].limit
            }
          }
        }), () => this._getResults(id))
      }

      _updateParams = id => newParams => {
        this.setState(prevState => ({
          queries: {
            ...prevState.queries,
            [id]: {
              ...prevState.queries[id],
              params: { ...prevState.queries[id].params, ...newParams }
            }
          }
        }), () => this._getResults(id))
      }

      render() {
        console
        const { loading, data, helpers } = this.state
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
          helpers
        }

        const cookedData = transformer ? transformer(rawData) : rawData

        return <ComposedComponent {...omit(this.props, Object.keys(defaultProps))} queries={cookedData} {...(transformer && cookedData)} />;
      }
    }
  )
);

export default lookup;
