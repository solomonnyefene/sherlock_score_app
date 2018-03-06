import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { any, isNull, reduce, omit } from 'underscore';
import { get } from 'util/request_helpers';
import { camelCase, isEmpty, map, pickBy } from 'lodash';
import { isNullOrUndefined } from 'util';

const lookup = defaultProps => (
  ComposedComponent => (
    class Lookup extends Component {
      static propTypes = {
        score: PropTypes.object.isRequired,
        id: PropTypes.string.isRequired,
        loader: PropTypes.any,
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
      }

      static defaultProps = {
        path: '/',
        params: {},
        limit: 50,
        offset: 0,
        async: false,
        ...defaultProps
      }

      constructor(props) {
        const overriddenProps = { props, ...defaultProps }
        super(overriddenProps);

        this.state = {
          data: {},
          params: overriddenProps.params,
          path: overriddenProps.path,
          limit: overriddenProps.limit,
          offset: overriddenProps.offset,
          sortBy: overriddenProps.sortBy,
          sortDirection: overriddenProps.sortDirection
        }
      }

      componentDidMount() {
        if (this.props.skip) {
          return
        }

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
        get(this._endpoint, response => {
          const data = reduce(response, (memo, value, key) => {
            memo[camelCase(key)] = value;
            return memo;
          }, {});

          this.setState({ data });
        });
      }

      get _endpoint () {
        const { path, params, limit, offset, sortBy: by, sortDirection: order } = this.state
        const computedPath = typeof path === 'function' ? path(this.props) : path
        const computedParams = typeof params === 'function' ? params(this.props) : params
        const setParams = pickBy({ limit, offset, by, order, ...computedParams }, val => !isNullOrUndefined(val))
        const queryParams = map(
          setParams,
          (val, name) => `${name}=${val}`
        )

        return `${ computedPath }?${ queryParams.join('&') }`;
      }

      get _total() {
        const { id } = this.props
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
        const { id } = defaultProps
        const { async, skip, loader } = this.props
        const { data } = this.state

        const loading = isEmpty(data)
        const cleanProps = omit(this.props, Object.keys(Lookup.defaultProps))

        if (loading && loader) {
          return loader
        }

        if (skip) {
          return <ComposedComponent {...cleanProps} {...this.props} />
        }

        const queryData = {
          [id]: {
            ...this.state,
            loading,
            total: this._total,
            perPage: this._perPage,
            totalPages: this._totalPages,
            currentPage: this._currentPage,
            onSort: this._onSort,
            onPageChange: this._onPageChange,
            updateParams: this._updateParams,
            refetch: this._getResults
          }
        }

        return <ComposedComponent {...cleanProps} {...queryData} />;
      }
    }
  )
);

export default lookup;
