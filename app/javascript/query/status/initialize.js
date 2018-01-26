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
      cache_max_age: 86400
    },
    complete: (...args) => processResponse(query, ...args)
  });
}

function processResponse (query, { responseJSON = {} }) {
  const { id } = responseJSON;

  if (!id) {
    return query.set({
      status: 'error',
      message: 'There was an error running your query.'
    }).now();
  }

  query.set({
    id,
    status: 'progress',
    progress: 0
  }).now();
}

export default initialize;
