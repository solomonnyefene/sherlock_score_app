import { useState, useEffect } from "react";
import to from "../to";
import * as request from "../request_helpers";

export const method = {
  POST: "post",
  GET: "get",
};

export default ({ method, payload = '', url }, initialData = {}) => {
  const [data, setData] = useState(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsError(false);
      setIsLoading(true);

      const [data, err] = await to(request[method](url, payload));

      if (err) {
        setIsError(true);
      }
      setData(data);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  return [data, isLoading, isError];
};
