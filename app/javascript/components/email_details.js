import React from 'react';
import { Link } from 'react-router-dom';
import { queryCache, useMutation, useQuery } from 'react-query';
import { useHistory } from 'react-router-dom';

import Button from './button_with_icon';
import Conditions from './email_conditions';
import Content from './email_content';
import Dialog from './dialog';
import DropdownButton from '../features/emails/components/index/button';
import EmailSenderRecipient from './email_sender_recipient';
import Loading from './loading';
import PageHeader from './page_header';
import PageTitle from './page_title';
import Preview from './email_preview';
import Sidebar from './sidebar';
import UserAccount from '../features/emails/components/show/user_account';
import api from '../api';
import { LiveButton } from './live_button';
import { track } from '../util/track';

export const getSteps = (state) => [
  {
    done: true,
    name: 'Account or User',
  },
  {
    done: Boolean(state.email.alert.score_id),
    name: 'Entry conditions',
  },
  {
    done:
      state.email.alert.score === 'user'
        ? Boolean(state.email.target.detail.sender_id)
        : Boolean(state.email.target.detail.recipient_id) &&
          Boolean(state.email.target.detail.sender_id),
    name: 'Sender and Recipient',
  },
  {
    done:
      Boolean(state.email.target.detail.content) &&
      Boolean(state.email.target.detail.subject),
    name: 'Content',
  },
  {
    done: true,
    name: 'Preview and status',
  },
];

const initialState = (email) => ({
  disabled: true,
  email: email || {
    alert: {
      custom_filter: {},
      filter_type: 'custom',
      frequency: 'realtime',
      id: undefined,
      live: false,
      name: 'Unnamed email',
      scope: 'account',
      score_id: undefined,
    },
    target: {
      name: 'email',
      detail: {
        action: 'send',
        content: undefined,
        recipient_id: undefined,
        recipient_filter: undefined,
        sender_id: undefined,
        subject: undefined,
      },
    },
  },
});

const reducer = (prevState, action) => {
  switch (action.type) {
    case 'UPDATE_ACTION': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          target: {
            ...prevState.email.target,
            detail: {
              ...prevState.email.target.detail,
              action: action.action,
            },
          },
        },
      };
    }
    case 'UPDATE_CONDITIONS': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          alert: {
            ...prevState.email.alert,
            custom_filter: action.conditions,
          },
        },
      };
    }
    case 'UPDATE_CONTENT': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          target: {
            ...prevState.email.target,
            detail: {
              ...prevState.email.target.detail,
              content: action.content,
            },
          },
        },
      };
    }
    case 'UPDATE_NAME': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          alert: {
            ...prevState.email.alert,
            name: action.name,
          },
        },
      };
    }
    case 'UPDATE_PEOPLE': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          target: {
            ...prevState.email.target,
            detail: {
              ...prevState.email.target.detail,
              [action.scope]: action.value,
            },
          },
        },
      };
    }
    case 'UPDATE_SCOPE': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          alert: {
            ...prevState.email.alert,
            scope: action.scope,
          },
        },
      };
    }
    case 'UPDATE_SCORE_ID': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          alert: {
            ...prevState.email.alert,
            score_id: action.id,
          },
        },
      };
    }
    case 'UPDATE_SUBJECT': {
      return {
        ...prevState,
        email: {
          ...prevState.email,
          target: {
            ...prevState.email.target,
            detail: {
              ...prevState.email.target.detail,
              subject: action.subject,
            },
          },
        },
      };
    }
  }
};

// Public: Display a form to edit or create an email.
//
// email  - In case of editing an email, It's an object with the data to be updated.
//          Will be undefined if the user is creating a new email.
//
// id     - String ID of the email. Will be `new` if It is creating a new email.
//
// isEdit - Boolean representing if the fields have to be open.
//
// isNew  - Boolean representing if It's a new email to be created.
//
// save   - Function to be called to save or update the email. It receives the whole
//          email object.
//
// Returns React.Node
export const Details = ({ email, id, isEdit = false, isNew = false, save }) => {

  const [state, dispatch] = React.useReducer(reducer, {
    ...initialState(email),
  });

  const [showDelete, setShowDelete] = React.useState(false);
  const isLive = state.email?.alert?.live;
  const steps = getSteps(state);
  const disabled = steps.some((step) => !step.done);


  let links = [
    {
      label: 'Sequence',
      to: `/emails/${id}`,
    },
  ]
  
  const updateAction = (action) => dispatch({ type: 'UPDATE_ACTION', action });

  const updateConditions = (conditions) =>
    dispatch({ type: 'UPDATE_CONDITIONS', conditions });

  const updateContent = (content) =>
    dispatch({ type: 'UPDATE_CONTENT', content });

  const updateName = (name) => dispatch({ type: 'UPDATE_NAME', name });

  const updatePeople = (scope) => ({ value }) =>
    dispatch({ type: 'UPDATE_PEOPLE', scope, value });

  const updateScope = (scope) => dispatch({ type: 'UPDATE_SCOPE', scope });

  const updateScore = ({ value }) =>
    dispatch({ type: 'UPDATE_SCORE_ID', id: value });

  const updateSubject = (subject) =>
    dispatch({ type: 'UPDATE_SUBJECT', subject });

  const pause = () => {
    track('Email paused');
    save({
      ...state,
      email: {
        ...state.email,
        alert: { ...state.email.alert, live: false },
      },
    });
  };

  const setLive = () => {
    const {
      email: {
        alert,
        target: { detail },
      },
    } = state;

    track('Email Set live', {
      title: alert.name,
      filter: alert.scope,
      from: detail.sender_id,
      to: detail.recipient_id,
      delivery: detail.action,
    });

    save({
      ...state,
      email: {
        ...state.email,
        alert: { ...state.email.alert, live: true },
      },
    });
  };

  const handleSave = () => {
    const {
      email: {
        alert,
        target: { detail },
      },
    } = state;

    track('Email saved', {
      title: alert.name,
      filter: alert.scope,
      from: detail.sender_id,
      to: detail.recipient_id,
      delivery: detail.action,
    });

    save(state);
  };

  const history = useHistory();
  const [deleteEmail] = useMutation(() => api.delete(`/app/emails/${id}`), {
    onSuccess: () => {
      track('Email deleted');
      queryCache.refetchQueries('emails');
      history.push('/emails');
    },
  });

  const getLinks = () => {
    if(email && email.insights && email.insights.sent > 0){
      links = [
        {
          label: 'Insights',
          to: `/emails/${id}/insights`,
        },
        ...links
      ]
    }
     return links
  }

  return (
    <>
      <PageHeader
        links={getLinks()}
        showNavigation
        actions={[
          // <ReturnButton
          //   id={state.email.alert?.id}
          //   isEdit={isEdit}
          //   isNew={isNew}
          //   key="return-button"
          // />,
          !isNew && (
            <MoreActionsButton
              data-testid="more-action"
              deleteEmail={() => setShowDelete(true)}
              key="more-actions-button"
            />
          ),
          !isNew && !isEdit && (
            <LiveButton
              isLive={isLive}
              key="live-button"
              pause={pause}
              disabled={disabled}
              setLive={setLive}
            />
          ),
          <SaveButton
            disabled={disabled}
            isEdit={isEdit}
            isNew={isNew}
            key="save-button"
            save={handleSave}
            track={track}
            id={id}
          />,
        ]}
        title={
          <PageTitle
            badges={pageTitleBadge({ isLive, isNew })}
            editable
            onChange={updateName}
            placeholder="Name your email"
            value={state.email.alert.name}
          />
        }
      />
      <Dialog
        data-testid="dialog"
        message="Are you sure you want to delete this email?"
        onConfirm={deleteEmail}
        onClose={() => setShowDelete(false)}
        opened={showDelete}
        title="Confirm"
      />
      <div className="flex flex-auto m-8">
        <div className="flex flex-1 pr-4">
          <Sidebar items={steps} />
        </div>
        <div css={{ flex: 3 }}>
          <UserAccount
            isEdit={isEdit}
            onUpdate={updateScope}
            value={state.email.alert.scope}
          />
          <Conditions
            isEdit={isEdit}
            onUpdate={updateConditions}
            onUpdateScore={updateScore}
            progress={steps[1].done}
            scope={state.email.alert.scope}
            scoreId={state.email.alert.score_id}
            stepData={state.email.alert.custom_filter}
          />
          <EmailSenderRecipient
            isEdit={isEdit}
            onUpdate={updatePeople}
            progress={steps[2].done}
            stepData={state.email.target.detail}
            scope={state.email.alert.scope}
            to={state.email.alert.scope !== 'user'}
          />
          <Content
            action={state.email.target.detail.action}
            content={state.email.target.detail.content}
            isEdit={isEdit}
            onUpdateAction={updateAction}
            onUpdateContent={updateContent}
            onUpdateSubject={updateSubject}
            progress={steps[3].done}
            scope={state.email.alert.scope}
            subject={state.email.target.detail.subject}
          />
          <Preview
            action={state.email.target.detail.action}
            email={state.email}
            isEdit={isEdit}
            isLive={!isNew && isLive}
            pause={pause}
            progress={steps.every((step) => Boolean(step.done))}
            save={handleSave}
            setLive={setLive}
          />
        </div>
      </div>
    </>
  );
};

const MoreActionsButton = ({ deleteEmail }) => {
  const options = [
    {
      id: 'act_1',
      label: 'Delete',
      key: 'delete-action',
      onPress: () => deleteEmail(),
    },
  ];

  return <DropdownButton key="more" label="More" options={options} />;
};

const ReturnButton = ({ id, isEdit, isNew }) =>
  isEdit ? (
    <Link to={isNew ? '/emails' : `/emails/${id}`}>
      <Button text="Cancel" variant="normal" />
    </Link>
  ) : (
    <Link
      to={{  pathname: `/emails`,  tab:'EMAILS'  }}>
     <Button text="Back" variant="normal" />
   </Link>
  );

const SaveButton = ({ id, disabled, isEdit, isNew, save, track }) =>
  isEdit ? (
    <Button
      disabled={disabled}
      key="save"
      onClick={save}
      text={isNew ? 'Save and exit' : 'Save changes'}
      variant={disabled ? 'outline' : 'primary'}
    />
  ) : (
    <Link to={`/emails/${id}/edit`} onClick={() => track('Email edited')}>
      <Button key="edit" variant="outline" text="Edit email" />
    </Link>
  );

const pageTitleBadge = ({ isNew, isLive }) => {
  if (isNew) return [{ text: 'Draft', type: 'inverted' }];
  return isLive
    ? [{ text: 'Live', type: 'active' }]
    : [{ text: 'Paused', type: 'inactive' }];
};

export default ({ history, id, location }) => {
  const isNew = id === 'new';
  const post = async (email) => api.post('/app/emails', email);
  const put = async (email) => api.put(`/app/emails/${id}`, email);
  const [mutate] = useMutation(isNew ? post : put, {
    onSuccess: () => {
      queryCache.refetchQueries('emails');
      history.push('/emails');
    },
  });

  if (isNew) {
    return (
      <Details
        id={id}
        isEdit={isNew || location.pathname.match(/edit/)}
        isNew={isNew}
        save={mutate}
      />
    );
  }

  const { data, loading } = useQuery(['emailDetails', id], () =>
    api.get(`/app/emails/${id}`)
  );

  if (loading) {
    return (
      <div className="flex justify-center flex-1 pt-8">
        <Loading />
      </div>
    );
  }

  return (
    <Details
      email={data}
      id={id}
      isEdit={isNew || location.pathname.match(/edit/)}
      isNew={isNew}
      save={mutate}
    />
  );
};
