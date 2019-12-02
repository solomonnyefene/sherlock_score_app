import React from 'react';

import Details from 'features/emails/components/show/details';

export default ({ id, history, location }) => {
  const deleteEmail = async id => {
    history.push('/emails');
  };

  const saveEmail = async (newEmail, redirect = true) => {
    history.push('/emails');
  };

  if (id === 'new') {
    return (
      <Details
        id={id}
        isEdit
        saveEmail={saveEmail}
        deleteEmail={deleteEmail}
        history={history}
      />
    );
  }

  return (
    <Details
      id={id}
      saveEmail={saveEmail}
      deleteEmail={deleteEmail}
      isEdit={location.pathname.match(/edit/)}
      history={history}
    />
  );
};
