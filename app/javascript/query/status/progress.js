import { getQueryResponse, initializeQueryResponse } from '../state';
import Request from '../request';

const ERROR_MESSAGE = messages =>
  `There was an error running your query: ${messages.join(', ')}. Please contact customer success if this problem persists.`;

function progress (query) {
  initializeQueryResponse(query);

  if (query.status !== 'progress') { // Cancellation or error
    return;
  }

  const { product, id } = query;

  const queryResponse = getQueryResponse(id);
  const responseFromState = queryResponse[serializeOptions(query)];

  if (responseFromState && responseFromState.data) {
    return query.set({
      response: responseFromState,
      status: 'response'
    });
  }

  const request = new Request(product, id);

  request.sendProgress({
    options: query.options,
    complete: (...args) => processResponse(query, ...args)
  });
}

function processResponse (query, { responseJSON = {} }, status) {
  const { completed, progress, messages } = responseJSON;

  const queryResponse = getQueryResponse(query.id);
  const optionKey = serializeOptions(query);
  queryResponse.set(optionKey, responseJSON);

  if (status === 'error') {
    return query.set({
      status: 'error',
      message: ERROR_MESSAGE(messages)
    });
  }

  if (completed) {
    return query.set({
      status: 'response',
      progress,
      response: responseJSON
    });
  }

  query.set('progress', progress);
  query.getListener().emit('query:progress', progress);
}

function serializeOptions ({ options }) {
  return JSON.stringify(options.toJS());
}

export default progress;
