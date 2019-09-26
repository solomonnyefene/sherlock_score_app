export default async toResolve =>
  typeof toResolve === 'function'
    ? to(new Promise(resolve => resolve(toResolve())))
    : toResolve.then(res => [res, undefined]).catch(err => [undefined, err]);
