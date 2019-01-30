import React from 'react';
import Index from 'features/account_activation/components/index';

const conditions = [
  {
    title: 'Account has done sent message more than 2,000 times ever ever ever ever ever ever ever ever ever ever ever ever',
    type: 'trait',
  },
  {
    title: 'Account has trait live surveys more than 2',
    type: 'event',
  },
  {
    title: 'Account has done connected data at least 1 times ever',
    type: 'event',
  },
  {
    title: 'Account has trait active accounts more than 10',
    type: 'event',
  },
];

export default class IndexContainer extends React.Component {
  render() {
    return <Index conditions={conditions} />;
  }
}
