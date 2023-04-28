import React, { useContext, useRef } from 'react';

import Notice from 'components/core/notice';
import { UserContext } from 'lib/context';
import Header from '../components/header';
import Field from './field';

const ProfileTab = () => {
  const user = useContext(UserContext);
  const notice = useRef(null);

  const editWithDevise = () => {
    window.location.href = '/users/edit';
  };

  const fields = [
    {
      key: 'name',
      field: 'Name',
      value: user.name,
      isEditable: true,
      onClick: () => editWithDevise(),
    },
    {
      key: 'email',
      field: 'Email',
      value: user.email,
      isEditable: true,
      onClick: () => editWithDevise(),
    },
    {
      key: 'password',
      field: 'Password',
      value: '**********',
      isEditable: true,
      onClick: () => editWithDevise(),
    },
  ];

  return (
    <>
      <Header />
      <Container>
        <Notice ref={notice} />
        <Heading>My Profile</Heading>
        <ul>
          {fields.map((field) => (
            <Field {...field} />
          ))}
        </ul>
      </Container>
    </>
  );
};

const Container = (props) => (
  <div
    css={{
      background: '#ffffff',
      border: '1px solid #dddddd',
      borderRadius: '5px',
      margin: '25px',
      padding: '20px 50px 50px',
    }}
    {...props}
  />
);

const Heading = (props) => (
  <h2
    css={{
      margin: '20px 0',
      fontSize: '1.2em',
    }}
    {...props}
  />
);

export default ProfileTab;
