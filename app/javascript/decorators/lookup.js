import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { any, isNull, reduce } from 'underscore';
import { get } from 'util/request_helpers';
import { camelCase, isEmpty, map, pickBy } from 'lodash';
import { isNullOrUndefined } from 'util';
import queryStore, { cacheQueryResult } from './query/store'

const lookup = ({ loader = null, path: initialPath = '/', params: initialParams = {}, limit: initialLimit = 50, offset: initialOffset = 0, id = null, sortDirection: initialSortDirection, sortBy: initialSortBy } = {}) => (
  ComposedComponent => (
    class Lookup extends Component {
      state = {
        params: initialParams,
        path: initialPath,
        limit: initialLimit,
        offset: initialOffset,
        sortBy: initialSortBy,
        sortDirection: initialSortDirection,
        data: {}
      };

      static propTypes = {
        score: PropTypes.object.isRequired,
        updateKey: PropTypes.string
      };

      componentDidMount() {
        this._getResults();
      }

      componentWillReceiveProps (nextProps) {
        if (nextProps.updateKey !== this.props.updateKey) {
          this._resetResults();
        }
      }

      componentDidUpdate () {
        if (isEmpty(this.state.data)) {
          this._getResults();
        }
      }

      _getResults () {
        const { score } = this.props;
        const cachedResult = queryStore[this._endpoint]

        // Here we should compare to some `lastExport` timestamp instead
        // of midnight last night!
        if (cachedResult && cachedResult.ts > new Date().setHours(0, 0, 0, 0)) {
          return this.setState({ data: cachedResult.data })
        }

        get(this._endpoint, response => {
          const data = reduce(response, (memo, value, key) => {
            memo[camelCase(key)] = value;
            return memo;
          }, {});

          this.setState({ data });
          cacheQueryResult(this._endpoint, { ts: Date.now(), data })
        });
      }

      get _endpoint () {
        const { score } = this.props;
        const { path, params, limit, offset, sortBy: by, sortDirection: order } = this.state
        const computedPath = typeof path === 'function' ? path(this.props) : path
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
        const isLoading = isEmpty(this.state.data)

        if (isLoading && loader) {
          return loader;
        }

        const helpers = {
          total: this._total,
          perPage: this._perPage,
          totalPages: this._totalPages,
          currentPage: this._currentPage,
          onSort: this._onSort,
          onPageChange: this._onPageChange,
          updateParams: this._updateParams
        }

        return <ComposedComponent {...this.props} {...this.state} {...this.state.data} {...helpers} loading={isLoading} />;
      }
    }
  )
);

export default lookup;
