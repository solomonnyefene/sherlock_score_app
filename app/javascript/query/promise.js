import { identity } from 'underscore';
import { getQuery } from './state';
import statusHandlers from './status';

const { COMPLETION_STATUS, ERROR_STATUSES, CANCELLED_STATUS } = statusHandlers;

const promiseListener = (listener, onProgress) => (resolve, reject) => {
  const stopListening = () => {
    listener.off('update', statusHandler);
    listener.off('query:progress', progressHandler);
  };

  const statusHandler = state => {
    if (state.status === COMPLETION_STATUS) {
      stopListening();
      resolve(state);
    } else if ([...ERROR_STATUSES, CANCELLED_STATUS].includes(state.status)) {
      stopListening();
      reject(state);
    }
  };

  const progressHandler = progress => {
    onProgress(progress);
  };

  listener.on('update', statusHandler);
  listener.on('query:progress', progressHandler);
};

const QueryPromise = (queryName, progressHandler = identity) => {
  const query = getQuery(queryName);

  if (!query) {
    return new Promise((resolve, reject) => reject());
  }

  const listener = query.getListener();

  return new Promise(promiseListener(listener, progressHandler));
};

export default QueryPromise;
