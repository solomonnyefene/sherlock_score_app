import React from 'react';
import Details from 'features/account_activation/components/details/index';

const conditions = [
  {
    title: 'Account has done sent message more than 2,000 times ever ever ever ever ever ever ever ever ever ever ever ever',
    completed: true,
  },
  {
    title: 'Account has trait live surveys more than 2',
    completed: true,
  },
  {
    title: 'Account has done connected data at least 1 times ever',
    completed: true,
  },
  {
    title: 'Account has trait active accounts more than 10',
    completed: false,
  },
];

export default class DetailsContainer extends React.Component {
  render() {
    return <Details conditions={conditions} />;
  }
}
