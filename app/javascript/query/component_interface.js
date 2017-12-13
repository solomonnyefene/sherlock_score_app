import queryMount from './mount';
import { getQuery } from './state';
import statusHandlers from './status';
import Request from './request';
import QueryPromise from './promise';

const { PROGRESS_STATUSES, COMPLETION_STATUS, ERROR_STATUSES, CANCELLED_STATUS } = statusHandlers;

const AD_HOC = { id: 0 };

const getAdHocId = () => `__adhoc_${AD_HOC.id++}`;

export const runAdHocQuery = (queryType, product, options) => {
  const queryName = getAdHocId();

  queryMount(queryName, queryType, product);

  return runQuery(queryName, options);
};

export const runQuery = (queryName, { globalFilter, params, options, progressHandler } = {}) => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  const queryState = {
    status: 'prepare'
  };

  if (params) {
    queryState.params = params;
  }

  if (options) {
    queryState.options = Object.assign(query.options.toJS(), options);
  }

  query.set(queryState);

  return QueryPromise(queryName, progressHandler);
};

export const cancelQuery = queryName => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  query.set('status', 'cancelled');
};

export const runExport = (queryName, params) => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  const { product } = query;

  const request = new Request(product);

  request.sendExport(params);
};

export const queryProgress = queryName => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  return query.progress || 0.0;
};

export const queryInProgress = queryName => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  const { status } = query;

  return status && PROGRESS_STATUSES.includes(status);
};

export const queryCompleted = queryName => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  const { status } = query;

  return status === COMPLETION_STATUS;
};

export const queryCancelled = queryName => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  const { status } = query;

  return status === CANCELLED_STATUS;
};

export const queryErrored = queryName => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  const { status } = query;

  return status && ERROR_STATUSES.includes(status);
};

export const getLegacyQueryResults = queryName => {
  const query = getQuery(queryName);

  if (!query) {
    return;
  }

  return query.collection;
};
