import { useState, useEffect } from 'react';
import to from '../to';
import * as request from '../request_helpers';

export const method = {
  POST: 'post',
  GET: 'get',
  PUT: 'put',
  DELETE: 'destroy'
};

export default (
  {
    method = 'get',
    payload = undefined,
    url,
    condition = () => true,
    callback = () => {}
  },
  initialData = undefined
) => {
  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [isUpdated, setUpdated] = useState(false);

  const didUnmount = () => {
    return;
  };

  const didUpdate = () => {
    const fetchData = async () => {
      setIsError(false);
      setIsLoading(true);

      const [data, err] = await to(request[method](url, payload));

      if (err) {
        setIsError(true);
      }
      setData(data);
      setIsLoading(false);
      callback(data);
    };

    if (condition()) {
      fetchData();
    }
    return didUnmount;
  };

  const doUpdate = args => {
    setUpdated(!isUpdated);
    return args;
  };

  useEffect(didUpdate, [isUpdated]);

  return Object.assign([data, isLoading, isError, doUpdate], {
    data,
    isLoading,
    isError,
    doUpdate
  });
};
