import { initializeQuery } from './state';
import QueryController from './controller';

function queryMount (queryName, queryType, product) {
  initializeQuery(queryName, queryType, product);
  return new QueryController(queryName);
}

export default queryMount;
