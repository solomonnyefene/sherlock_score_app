import { getQueryResponse, initializeQueryResponse } from '../state';
import Request from '../request';

function initialize (query) {
  const { id, product } = query;

  if (query.status !== 'initialize') { // Cancellation or error
    return;
  }

  if (id) {
    return query.set({
      status: 'progress',
      progress: 0
    }).now();
  }

  const request = new Request(product);

  request.sendInitialize({
    data: {
      ...query.options.toJS(),
      product_id: product.get('km_product_id'),
      query_type: query.type,
      query_params: query.params.toJS(),
      source: 'front_end',
      priority: 'default',
      cache_max_age: 3600
    },
    complete: (...args) => processResponse(query, ...args)
  });
}

function processResponse (query, { responseJSON = {} }, status) {
  const { id, completed } = responseJSON;

  if (!id || status === 'error') {
    return query.set({
      status: 'error',
      message: 'There was an error running your query.'
    }).now();
  }

  if (completed) {
    initializeQueryResponse(query);

    const queryResponse = getQueryResponse(query.id);
    const optionKey = serializeOptions(query);
    queryResponse.set(optionKey, responseJSON);

    return query.set({
      id,
      status: 'response',
      progress: 1,
      response: responseJSON
    });
  } else {
    query.set({
      id,
      status: 'progress',
      progress: 0
    }).now();
  }
}

function serializeOptions ({ options }) {
  return JSON.stringify(options.toJS());
}

export default initialize;
