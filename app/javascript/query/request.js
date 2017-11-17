import $ from 'jquery';
import { QUERY_API_V3_ROOT } from 'config';

const QUERY_INITIALIZE_URL = () => `${QUERY_API_V3_ROOT}queries`;
const QUERY_PROGRESS_URL = (id, params) => `${QUERY_API_V3_ROOT}queries/${id}?${params}`;
const QUERY_EXPORT_URL = () => `${QUERY_API_V3_ROOT}exports`;

class Request {
  constructor (product, id) {
    this._product = product;
    this._id = id;
  }

  sendInitialize (data) {
    const request = this._build('POST', QUERY_INITIALIZE_URL());

    this._send({ ...request, ...data });
  }

  sendProgress (data) {
    const { options = {} } = data;
    const request = this._build('GET', QUERY_PROGRESS_URL(this._id, $.param(options)));

    this._send({ ...request, ...data });
  }

  sendExport (data) {
    const request = this._build('POST', QUERY_EXPORT_URL());

    this._send({ ...request, ...data });
  }

  deleteQuery () {
    const request = this._build('DELETE', QUERY_PROGRESS_URL(this._id));

    this._send(request);
  }

  _build (method, url) {
    return {
      method,
      url,
      contentType: this._getContentType(method),
      dataType: 'json',
      headers: { Authorization: this._product.getQueryAuth() },
      xhrFields: { withCredentials: true }
    };
  }

  _getContentType (method) {
    if (method !== 'GET') {
      return 'application/json';
    }
  }

  _send (request) {
    if (request.contentType === 'application/json' && typeof request.data !== 'string') {
      request.data = JSON.stringify(request.data);
    }

    return $.ajax(request);
  }
}

export default Request;
