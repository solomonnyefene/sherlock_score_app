import Request from '../request';

function cancelled (query) {
  const { id, product } = query;

  if (query.status !== 'cancelled') { // Cancellation or error
    return;
  }

  const request = new Request(product, id);

  request.deleteQuery();
}

export default cancelled;
