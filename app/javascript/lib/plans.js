'use strict';

import API from '../api';

export const fetchPlans = () => API.get('/app/plans');
