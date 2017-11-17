import Freezer from 'freezer-js';
import QueryConfig from './config';

/*
 * State Structure
 * {
 *   queryRefs: {
 *     humanizedRefName: queryNode
 *   },
 *   _queries: {
 *     queryId: {
 *       jsonSerializedQueryParams: queryResponseNode
 *     }
 *   }
 * }
 */

const EMPTY_STATE = {
  queryRefs: {},
  _queries: {}
};

const emptyQuery = (product, type, { settings, options, params }) => ({
  product, // Will not be frozen because it's an instance
  type,
  settings,
  options,
  params,
  id: undefined,
  status: undefined,
  progress: undefined,
  message: undefined,
  results: undefined,
  collection: undefined,
  response: {}
});

const freezer = new Freezer(EMPTY_STATE);

export const getState = freezer.get;

export const getQuery = queryRefName => freezer.get().queryRefs[queryRefName];

export const initializeQuery = (name, type, product) => {
  const queryConfig = QueryConfig[type] || // eslint-disable-next-line no-console
    console.warn(`No query configuration found for "${type}"`) ||
    QueryConfig.default;

  const newQueryRef = emptyQuery(product, type, queryConfig);

  freezer.get().queryRefs.set(name, newQueryRef); // nuke old state from orbit
};

export const getQueryResponse = queryId => freezer.get()._queries[queryId];
export const removeQueryResponse = queryId => freezer.get()._queries.remove(queryId);

export const initializeQueryResponse = ({ id }) => {
  if (!getQueryResponse(id)) {
    freezer.get()._queries.set(id, {});
  }
};

// This isn't intended for consumption outside of tests. It completely clears
// the state
export const _wipeState = () => freezer.set(EMPTY_STATE);
