import api from '../api';
import Button from './button_with_icon';
import Dialog from './dialog';
import DropdownButton from '../features/emails/components/index/button';
import Loading from './loading';
import PageHeader from './page_header';
import PageTitle from './page_title';
import React, { useState } from 'react';
import Table from 'components/new_table';
import { getSteps } from './email_details';
import { Identity } from 'components/new_table/cells';
import { Link } from 'react-router-dom';
import { LiveButton } from './live_button';
import { queryCache, useMutation, useQuery } from 'react-query';
import { track } from '../util/track';
import { useHistory } from 'react-router-dom';
import moment from 'moment'

const COLUMNS = [
  {
    id: 'email',
    name: 'Contact',
    type: 'normal',
    accessor: (row) => row.email,
    width: 400,
    render: ({ row: { _original } }) => <Identity value={_original} />,
  },
  {
    id: 'sender',
    name: 'Sender',
    type: 'normal',
    accessor: (row) => row.sender,
  },
  {
    id: 'sent',
    name: 'Sent',
    type: 'normal',
    accessor: (row) => row.status == 'action_required' ? '-' : moment(row.updated_at * 1000).fromNow(),
  },
  {
    id: 'opened',
    name: 'Opened',
    type: 'normal',
    accessor: (row) => row.opened,
  },
  {
    id: 'clicked',
    name: 'Clicked',
    type: 'normal',
    accessor: (row) => row.clicked,
  },
  {
    id: 'replied',
    name: 'Replied',
    type: 'normal',
    accessor: (row) => row.replied,
  },
];



// Public: Page component that renders a contact list with some detailed informations
//         about the email.
//
// contacts  - Array of objects that represents the contact list.
// email     - Object with the email data.
// emailName - String representing the email name.
// id        - String ID of the email.
// insights  - An Object with the stats related to the email. Expected format
//             is:
//
//             :clicked - String of the percentage of emails that had a click
//                        on any link it contained.
//             :opened  - String of the percentage of emails opened.
//             :replied - String of the percentage of emails that got a reply.
//             :sent    - Number of emails sent in total.
//
// isLive    - A boolean representing if the email is live or paused.
// save      - Function to be called to update the email. It receives the whole
//             email object.
//
// Returns React.Node
export const EmailInsights = ({
  contacts = [],
  email,
  emailName,
  id,
  insights,
  isLive,
  save,
}) => {
  const history = useHistory();
  const [showDelete, setShowDelete] = useState(null);
  const [deleteEmail] = useMutation(() => api.delete(`/app/emails/${id}`), {
    onSuccess: () => {
      track('Email deleted');
      queryCache.refetchQueries('emails');
      history.push('/emails');
    },
  });

  let links = [
    {
      label: 'Sequence',
      to: `/emails/${id}`,
    },
  ]
  

  const getLinks = (id, email) => {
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


  const confirmDelete = () => deleteEmail();

  const isEmailComplete = getSteps({ email }).every((step) =>
    Boolean(step.done)
  );

  const pause = () => {
    if (isEmailComplete) {
      track('Email paused');
      save({
        ...email,
        alert: { ...email.alert, live: false },
      });
    }
  }

  const setLive = () => {
    if (isEmailComplete) {
      const {
        alert,
        target: { detail },
      } = email;

      track('Email Set live', {
        title: alert.name,
        filter: alert.scope,
        from: detail.sender_id,
        to: detail.recipient_id,
        delivery: detail.action,
      });

      save({
        ...email,
        alert: { ...email.alert, live: true },
      });
    }
  }

  return (
    <>
      <PageHeader
        links={getLinks(id, email)}
        showNavigation
        actions={[
          <Link
             to={{  pathname: `/emails`,  tab:'EMAILS'  }}>
            <Button text="Back" variant="normal" />
          </Link>,
          <MoreActionsButton
            deleteEmail={() => setShowDelete(true)}
            key="more-actions-button"
          />,
          <LiveButton
            disabled={!isEmailComplete}
            isLive={isLive}
            key="live-button"
            pause={pause}
            setLive={setLive}
          />,
          <EditButton key="edit-button" id={id} />,
        ]}
        title={
          <PageTitle
            badges={pageTitleBadge(isLive)}
            placeholder="Name your email"
            value={emailName}
          />
        }
      />
      <Dialog
        message="Are you sure you want to delete this email?"
        onConfirm={confirmDelete}
        onClose={() => setShowDelete(false)}
        opened={showDelete}
        title="Confirm"
      />
      <div className="flex flex-col items-center justify-center m-8 bg-white border border-gray-400 border-solid shadow-md">
        <div className="flex w-full text-center">
          <div className="w-48 py-10 border-r border-gray-400 border-solid">
            <label className="text-gray-600">Sent</label>
            <h1 className="mt-2 text-3xl font-bold">{insights?.sent}</h1>
          </div>
          <div className="w-48 py-10 border-r border-gray-400 border-solid">
            <label className="text-gray-600">Opened</label>
            <h1 className="mt-2 text-3xl font-bold">{insights?.opened}</h1>
          </div>
          <div className="w-48 py-10 border-r border-gray-400 border-solid">
            <label className="text-gray-600">Clicked</label>
            <h1 className="mt-2 text-3xl font-bold">{insights?.clicked}</h1>
          </div>
          <div className="w-48 py-10 border-r border-gray-400 border-solid">
            <label className="text-gray-600">Replied</label>
            <h1 className="mt-2 text-3xl font-bold">{insights?.replied}</h1>
          </div>
          <div className="py-12"></div>
        </div>
        <div className="w-full">
          <Table
            getTableProps={() => ({
              style: { overflow: 'visible' },
            })}
            data={contacts}
            columns={COLUMNS}
            pageSize={10}
            showPagination
            total={contacts.length}
            loading={false}
          />
        </div>
      </div>
    </>
  );
};

const pageTitleBadge = (isLive) => {
  return isLive
    ? [{ text: 'Live', type: 'active' }]
    : [{ text: 'Paused', type: 'inactive' }];
};

const EditButton = ({ id }) => (
  <Link to={`/emails/${id}/edit`} onClick={() => track('Email edited')}>
    <Button key="edit" variant="outline" text="Edit email" />
  </Link>
);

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

export default ({ id }) => {
  const put = async (email) => api.put(`/app/emails/${id}`, email);
  const { data = {}, status } = useQuery(['emailDetails', id], () =>
    api.get(`/app/emails/${id}`)
  );
  const [mutate] = useMutation(put, {
    onSuccess: () => {
      queryCache.refetchQueries('emails');
      queryCache.refetchQueries('emailDetails');
    },
  });

  if (status === 'loading') {
    return (
      <div className="flex justify-center flex-1 pt-8">
        <Loading />
      </div>
    );
  }

  return (
    <EmailInsights
      contacts={data.insights?.recipients}
      email={data}
      emailName={data.alert?.name}
      id={id}
      insights={data.insights}
      isLive={data.alert?.live}
      save={mutate}
    />
  );
};
