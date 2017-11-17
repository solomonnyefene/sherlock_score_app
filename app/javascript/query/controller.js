import { noop } from 'underscore';
import statusHandlers from './status';
import { getQuery } from './state';

const UPDATE = 'update';
const BEFORE_ALL = 'beforeAll';
const QUERY_PROGRESS = 'query:progress';

class QueryController {
  constructor (queryName) {
    this._queryName = queryName;
    this._handleStatusUpdates();
    this._validateStatus();
    this._invalidateIDIfParamsChange();
    this._pollQueryOnProgressCompletion();
    this._destroyPollOnCancel();
  }

  _handleStatusUpdates () {
    const query = this.getQuery();
    const listener = query.getListener();

    listener.on(UPDATE, ({ status }, previous) => {
      if (status !== previous.status) {
        this.runStatusHandler(statusHandlers[status]);
      }
    });
  }

  _validateStatus () {
    const query = this.getQuery();
    const listener = query.getListener();
    const { WHITELIST } = statusHandlers;

    listener.on(BEFORE_ALL, (event, state, previous) => {
      if (event !== UPDATE) {
        return;
      }

      const updated = state.status !== previous.status;
      const validStatus = !!WHITELIST[state.status];

      if (updated && !validStatus) {
        state.set('status', undefined).now();
      }
    });
  }

  _invalidateIDIfParamsChange () {
    const query = this.getQuery();
    const listener = query.getListener();

    listener.on(BEFORE_ALL, (event, state, previous) => {
      if (event !== UPDATE) {
        return;
      }

      if (state.params !== previous.params) {
        state.set('id', undefined).now();
      }
    });
  }

  _pollQueryOnProgressCompletion () {
    const listener = this.getQuery().getListener();
    const { progress } = statusHandlers;

    listener.on(QUERY_PROGRESS, () => {
      const query = this.getQuery();
      const { pollInterval } = query.settings;
      this.poll = setTimeout(() => this.runStatusHandler(progress), pollInterval);
    });
  }

  _destroyPollOnCancel () {
    const listener = this.getQuery().getListener();

    listener.on(UPDATE, ({ status }) => {
      if (status === 'cancelled') {
        clearTimeout(this.poll);
      }
    });
  }

  runStatusHandler (handler = noop) {
    const query = this.getQuery();
    handler(query);
  }

  getQuery () {
    return getQuery(this._queryName);
  }
}

export default QueryController;
