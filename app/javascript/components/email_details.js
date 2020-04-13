import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { queryCache, useMutation, useQuery } from 'react-query';

import Button from './button_with_icon';
import Conditions from './email_conditions';
import Content from './email_content';
import DropdownButton from '../features/emails/components/index/button';
import EmailSenderRecipient from './email_sender_recipient';
import Loading from './loading';
import PageHeader from './page_header';
import PageTitle from './page_title';
import Preview from './email_preview';
import Sidebar from './sidebar';
import UserAccount from '../features/emails/components/show/user_account';
import api from '../api';

const initialState = (email) => ({
  disabled: true,
  email: email || {
    alert: {
      custom_filter: {},
      filter_type: 'custom',
      frequency: 'realtime',
      id: undefined,
      live: true,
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
        sender_id: undefined,
        subject: undefined,
      },
    },
  },
  steps: [
    {
      done: true,
      name: 'Account or User',
    },
    {
      done: false,
      name: 'Entry conditions',
    },
    {
      done: false,
      name: 'Sender and Recipient',
    },
    {
      done: false,
      name: 'Content',
    },
    {
      done: true,
      name: 'Preview and status',
    },
  ],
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
      let steps = [...prevState.steps];
      if (Boolean(prevState.email.alert.score_id)) {
        steps[1].done = true;
      }
      return {
        ...prevState,
        email: {
          ...prevState.email,
          alert: {
            ...prevState.email.alert,
            custom_filter: action.conditions,
          },
        },
        steps,
      };
    }
    case 'UPDATE_CONTENT': {
      let steps = [...prevState.steps];
      if (Boolean(prevState.email.target.detail.subject)) {
        steps[3].done = true;
      }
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
        steps,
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
      let steps = [...prevState.steps];
      const otherScope =
        action.scope === 'recipient_id' ? 'sender_id' : action.scope;

      steps[2].done =
        prevState.email.alert.scope === 'user' ||
        Boolean(prevState.email.target.detail[otherScope]);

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
        steps,
      };
    }
    case 'UPDATE_SCOPE': {
      let steps = [...prevState.steps];
      steps[2].done =
        (action.scope === 'user' &&
          Boolean(prevState.email.target.detail.sender_id)) ||
        (action.scope === 'account' &&
          Boolean(prevState.email.target.detail.recipient_id) &&
          Boolean(prevState.email.target.detail.sender_id));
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
      let steps = [...prevState.steps];
      if (Boolean(prevState.email.alert.custom_filter)) {
        steps[1].done = true;
      }
      return {
        ...prevState,
        email: {
          ...prevState.email,
          alert: {
            ...prevState.email.alert,
            score_id: action.id,
          },
        },
        steps,
      };
    }
    case 'UPDATE_SUBJECT': {
      let steps = [...prevState.steps];
      steps[3].done =
        Boolean(prevState.email.target.detail.content) &&
        Boolean(action.subject.length);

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
        steps,
      };
    }
  }
};

// Public: Display a form to edit or create an email. The component uses React.memo
//         to prevent unnecessary rendering caused by the useQuery hook on window-refocus.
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
// save   - Function to be called to save or update the email. It recieves the whole
//          email object.
//
// Returns React.Node
export const Details = memo(
  ({ email, id, isEdit = false, isNew = false, save }) => {
    const [state, dispatch] = React.useReducer(reducer, {
      ...initialState(email),
    });

    const isLive = isNew;
    const disabled = Boolean(state.steps.filter((step) => !step.done).length);

    const updateAction = (action) =>
      dispatch({ type: 'UPDATE_ACTION', action });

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

    return (
      <>
        <PageHeader
          actions={[
            <ReturnButton
              id={state.email.alert?.id}
              isEdit={isEdit}
              isNew={isNew}
              key="return-button"
            />,
            !isNew && <MoreActionsButton key="more-actions-button" />,
            !isNew && !isEdit && (
              <LiveButton isLive={isLive.value} key="live-button" />
            ),
            <SaveButton
              disabled={disabled}
              isEdit={isEdit}
              isNew={isNew}
              key="save-button"
              save={save}
              state={state}
              id={id}
            />,
          ]}
          title={
            <PageTitle
              badges={pageTitleBadge({ isEdit, isNew })}
              editable
              onChange={updateName}
              placeholder="Name your email"
              value={state.email.alert.name}
            />
          }
        />
        <div className="flex flex-auto m-8">
          <div className="flex flex-1 pr-4">
            <Sidebar items={state.steps} />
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
              progress={state.steps[1].done}
              scope={state.email.alert.scope}
              scoreId={state.email.alert.score_id}
              stepData={state.email.alert.custom_filter}
            />
            <EmailSenderRecipient
              isEdit={isEdit}
              onUpdate={updatePeople}
              progress={state.steps[2].done}
              stepData={state.email.target.detail}
              to={state.email.alert.scope !== 'user'}
            />
            <Content
              content={state.email.target.detail.content}
              subject={state.email.target.detail.subject}
              action={state.email.target.detail.action}
              isEdit={isEdit}
              onUpdateAction={updateAction}
              onUpdateContent={updateContent}
              onUpdateSubject={updateSubject}
              progress={state.steps[3].done}
            />
            <Preview
              email={state.email}
              isEdit={isEdit}
              progress={
                state.steps.filter((step) => !Boolean(step.done)).length === 0
              }
            />
          </div>
        </div>
      </>
    );
  }
);

const LiveButton = ({ isLive }) =>
  isLive ? (
    <Button
      icon="pause-circle"
      iconColor="#000"
      onClick={() => {}}
      text="Pause"
      variant="outline"
    />
  ) : (
    <Button
      icon="play-circle"
      iconColor="#fff"
      onClick={() => {}}
      text="Set Live"
      variant="second"
    />
  );

const MoreActionsButton = () => {
  const options = [
    {
      id: 'act_1',
      label: 'Delete',
      key: 'delete-action',
      onPress: () => {},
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
    <Link to="/emails">
      <Button text="Back" variant="normal" />
    </Link>
  );

const SaveButton = ({ id, disabled, isEdit, isNew, save, state }) =>
  isEdit ? (
    <Button
      disabled={disabled}
      key="save"
      onClick={() => save(state)}
      text={isNew ? 'Save and exit' : 'Save changes'}
      variant={disabled ? 'outline' : 'primary'}
    />
  ) : (
    <Link to={`/emails/${id}/edit`}>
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

  const { data, isFetching } = useQuery(['emailDetails', id], () =>
    api.get(`/app/emails/${id}`)
  );

  if (isFetching) {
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
