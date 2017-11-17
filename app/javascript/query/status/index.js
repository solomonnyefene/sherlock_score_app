import { object } from 'underscore';

import prepare from './prepare';
import initialize from './initialize';
import progress from './progress';
import response from './response';
import cancelled from './cancelled';

const PROGRESS_STATUSES = [
  'prepare',
  'initialize',
  'progress',
  'response'
];

const ERROR_STATUSES = [
  'invalid',
  'error'
];

const COMPLETION_STATUS = 'complete';
const CANCELLED_STATUS = 'cancelled';

const validStatuses = [
  ...PROGRESS_STATUSES,
  ...ERROR_STATUSES,
  COMPLETION_STATUS,
  CANCELLED_STATUS
];

const WHITELIST = object(validStatuses, validStatuses);

export default {
  prepare, initialize, progress, response, cancelled,
  WHITELIST, PROGRESS_STATUSES, ERROR_STATUSES, COMPLETION_STATUS, CANCELLED_STATUS
};
