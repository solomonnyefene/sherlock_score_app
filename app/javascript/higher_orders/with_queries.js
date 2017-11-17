import React, { Component } from 'react';
import { any, every, keys, min, object, pick, pluck } from 'underscore';
import { getQuery } from 'query/state';
import {
  runQuery, cancelQuery, runExport,
  queryInProgress, queryCompleted, queryCancelled, queryErrored, queryProgress
} from 'query/component_interface';

/*
 * withQueries
 * Exposes query interface and properties to a concerned component. Will only
 * forceUpdate the concerned component if specified properties change
 *
 * @param {Object[]} concerns
 * @param {string} concerns[].name - Name of the query to listen to
 * @param {string[]} concerns[].properties - Query state properties to mount
 *
 * @param {Component} ConcernedComponent - Component to wrap
 *
 * @example
 * // Returns a wrapped Component that will listen to a query named 'wutang'
 * // will force update if query state properties 'progress' or 'status' change
 * // will provide properties outlined in component interface and will expose
 * // queryState prop:
 * //
 * // {object} queryState
 * // {object} queryState.wutang
 * // {string} queryState.wutang.status
 * // {number} queryState.wutang.progress
 *
 * withQueries([
 *   {
 *     name: 'wutang',
 *     properties: ['progress', 'status']
 *   }
 * ])(Component);
 */

const DEFAULT_PROPERTIES = ['results', 'progress', 'status', 'message'];

const withQueries = concerns => ConcernedComponent => class extends Component {
  componentWillMount () {
    this._updateHandlers = concerns.map(({ name, properties = DEFAULT_PROPERTIES }) => {
      const queryRef = getQuery(name);
      const listener = queryRef.getListener();

      const updateHandler = (state, previous) => {
        if (properties.find(property => state[property] !== previous[property])) {
          this.forceUpdate();
        }
      };

      listener.on('update', updateHandler);

      return { listener, updateHandler };
    });

    this._warnIfPropCollision();
  }

  componentWillUnmount () {
    this._updateHandlers.forEach(({ listener, updateHandler }) =>
      listener.off('update', updateHandler)
    );
  }

  _getQueryState () {
    return object(
      pluck(concerns, 'name'),
      concerns.map(({ name, properties = DEFAULT_PROPERTIES }) => pick(getQuery(name), ...properties))
    );
  }

  _warnIfPropCollision () {
    const collisionSet = pick(this.props, ...keys(this.getProps()));
    const collisionKeys = keys(collisionSet);

    if (collisionKeys.length) {
      const warning = [
        `${ConcernedComponent.name}: ${collisionKeys.length} prop collisions`,
        `Property collisions detected. Please see props: ${collisionKeys.join(', ')}`
      ].join('\n');
      console.warn(warning); // eslint-disable-line no-console
    }
  }

  _mapQueryStatusFunc (queryName, func, arrayCondition = any) {
    if (queryName) {
      return func(queryName);
    }

    return arrayCondition(concerns.map(({ name }) => func(name)));
  }

  _queryProgress = queryName => this._mapQueryStatusFunc(queryName, queryProgress, min);

  _queryInProgress = queryName => this._mapQueryStatusFunc(queryName, queryInProgress);

  _queryCompleted = queryName => this._mapQueryStatusFunc(queryName, queryCompleted, every);

  _queryErrored = queryName => this._mapQueryStatusFunc(queryName, queryErrored);

  _queryCancelled = queryName => this._mapQueryStatusFunc(queryName, queryCancelled);

  getProps () {
    const queryState = this._getQueryState();

    return {
      runQuery, cancelQuery, runExport,
      queryProgress: this._queryProgress,
      queryInProgress: this._queryInProgress,
      queryCompleted: this._queryCompleted,
      queryCancelled: this._queryCancelled,
      queryErrored: this._queryErrored,
      ...queryState
    };
  }

  render () {
    return <ConcernedComponent {...this.props} {...this.getProps()} />;
  }
};

export default withQueries;
