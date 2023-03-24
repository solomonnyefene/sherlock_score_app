
import React, {
  Fragment,
  useState,
  useMemo,
  useEffect,
  useCallback,
} from 'react';
import cx from 'classnames';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, queryCache } from 'react-query';
import { get, set, cloneDeep, update } from 'lodash';
import Body from '../../../../components/body';
import Button from 'components/button_with_icon';
import Card from './card';
import SendCard from './send_card';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import Subheading from 'components/subheading';
import api from '../../../../api';
import { track } from '../../../../util/track';
import { _css } from 'components/styling';
import Popup from 'components/popup';
import OutsideClickHandler from 'react-outside-click-handler';
import TextEditor from 'components/text_editor';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Sidebar from 'components/sidebar'
import Paginator from './../../../../components/new_table/components/paginator'



const NewButton = () => (
  <Link to="/emails/new" onClick={() => track('Email created')}>
    <Button variant="primary">+ New Email</Button>
  </Link>
);

const SettingsButton = () => (
  <Link to="/emails/settings/signatures">
    <Button variant="outline">Outreach settings</Button>
  </Link>
);

const DELETED = 'deleted';

const fetchCampaigns = () => api.get('/app/emails');
const fetchDrafts = (page) =>
  api.get(`/app/target_executions?status=action_required&page=${page || 1}`);

const updateDraft = ({ alert_id, refreshed_at, subject_id, detail, status }) =>
  api.patch(`/app/target_executions/${alert_id}`, {
    alert_id,
    refreshed_at,
    subject_id,
    detail,
    status,
  });

const STEPS = {
  READY_TO_SEND: 'READY_TO_SEND',
  EMAILS: 'EMAILS',
};

const Emails = () => {
  const { data: emails = [], loading } = useQuery('emails', fetchCampaigns);

  if (emails.length < 1) {
    return (
      <div className="flex flex-col items-center">
        <Title className="text-center pb-4">Automate your outreach</Title>
        <Body className="pb-4">Get started by creating your first email!</Body>
        <NewButton />
      </div>
    );
  }

  return (
    !loading && (
      <Fragment>
        <Title>
          {emails.length} email
          {emails.length !== 1 ? 's' : ''}
        </Title>
        {emails.map((email) => (
          <Card className="m-y-4" key={email.id} {...email} />
        ))}
      </Fragment>
    )
  );
};

const ReadyToSend = ({ onEdit, onDelete, traits, emails, pagination}) => {
  const [page, setPage] = useState(1);
  const [result, setResult] =  useState([]);
  const [total, setTotal] =  useState(0);
  const perPage = 20;

  useEffect(() => {
    const promise = Promise.resolve(fetchDrafts());
    promise.then((res) => {
      setResult(res.result);
      setTotal(res.total);
    });
  }, [])

  const pageChange = (newPage) => {
    const pages = Math.ceil(total / perPage)
    if(newPage > pages){
      return null
    }
    const promise = Promise.resolve(fetchDrafts(newPage));
    promise.then((res) => {
      setResult(res.result);
      setTotal(res.total);
      setPage(newPage)
    });
  }
   

  // if (emails.length < 1) {
  //   return (
  //     <div className="flex flex-col items-center">
  //       <Title className="text-center">Automate your outreach</Title>
  //       <Body className="pb-4">Get started by creating your first email!</Body>
  //       <NewButton />
  //     </div>
  //   );
  // }

  const cards = [];
  for (const draft of result) {
    const blocks = draft.detail.content.blocks;
    const email = emails.find((e) => e.id === draft.alert_id);
    cards.push(
      <SendCard
        onEdit={onEdit}
        {...draft}
        blocks={blocks.length}
        onDelete={() => onDelete(d)}
        email={email}
      />
    );
  }


  return (
    <Fragment>
      <Title >
        <b>
         {total} email{total !== 1 && 's'} ready-to-send
        </b>
      </Title>
      {cards}
      <Paginator
        total={total}
        perPage={perPage}
        pages={Math.ceil(total / perPage)}
        pageSize={perPage}
        page={page}
        currentPage={page}
        onPageChangeAsync={pageChange}
      />
    </Fragment>
  );
};

const Index = (props) => {
  const { data: emails = [], status } = useQuery('emails', fetchCampaigns);
  const [updateDraftMutation, { saveStatus }] = useMutation(updateDraft, {
    onSuccess: () => {
      queryCache.refetchQueries('outreachDrafts');
    },
  });
  const [tab, setTab] = useState(STEPS.READY_TO_SEND);
  const [draftEditorDraft, setDraftEditorDraft] = useState(null);
  const [draftEditorSubject, setDraftEditorSubject] = useState(null);
  const [draftEditorBody, setDraftEditorBody] = useState(null);
  const [hasDraftChanged, setHasDraftChanged] = useState(false);

  // const draftEditorAlert = useMemo(() => {
  //   if (!draftEditorContext) {
  //     return null
  //   }

  //   return emails.find(e => e.id === draftEditorContext.alert_id)
  // }, [draftEditorContext])

 
  const sidebarItems = [
    {name:'Ready to send',
     onClick: () => setTab(STEPS.READY_TO_SEND),
     done: tab === 'READY_TO_SEND' && true
    },

    {name:'All emails', 
     onClick: () => setTab(STEPS.EMAILS),
     done: tab === 'EMAILS' && true
    }
  ]

  const { data = [] } = useQuery(['traits'], () => api.get(`/app/traits`));
  const mappedTraits = data.reduce((acc, item) => {
    const scope = item.scope === 'user' ? 'user' : 'account';
    const key = `${scope} traits`;
    return {
      ...acc,
      [key]: [
        ...(acc[key] || []),
        { label: `${scope}.${item.name}`, name: item.name },
      ],
    };
  }, {});

  const _traits = {
    'dynamic blocks': [{ label: 'activation', name: 'Activation Steps' }],
    ...mappedTraits,
  };

  useEffect(() => {
    track('Outreach viewed');
    if(props.location.tab){
      setTab(props.location.tab)
    }
  }, []);

  const onSubjectChange = (subject) => {
    !hasDraftChanged && setHasDraftChanged(true);
    setDraftEditorSubject(subject);
  };

  const onBodyChange = (body) => {
    !hasDraftChanged && setHasDraftChanged(true);
    setDraftEditorBody(body);
  };

  const onOutsideClick = useCallback(() => {
    if (
      !hasDraftChanged ||
      confirm(
        'Are you sure you want to close the email editor? You will lose any changes made.'
      )
    ) {
      setDraftEditorDraft(null);
      setDraftEditorSubject(null);
      setDraftEditorBody(null);
    }
  }, [draftEditorSubject, draftEditorBody, hasDraftChanged]);

  const onEdit = (draft) => {
    setDraftEditorDraft(draft);
    setDraftEditorSubject(draft.detail.message.subject);
    setDraftEditorBody(cloneDeep(draft.detail.content)); // Failing to clone will cause the Ready to Send card to update on edit.
    setHasDraftChanged(false);
  };

  const onDelete = async (draft) => {
    try {
      await updateDraftMutation({
        alert_id: draft.alert_id,
        refreshed_at: draft.refreshed_at,
        subject_id: draft.subject_id,
        status: DELETED,
      });
    } catch (err) {
      console.error(err);
      alert(`Failed to delete draft: ${err.message}`);
    }
  };

  const onSaveAndClose = useCallback(async () => {
    try {
      await updateDraftMutation({
        alert_id: draftEditorDraft.alert_id,
        refreshed_at: draftEditorDraft.refreshed_at,
        subject_id: draftEditorDraft.subject_id,
        detail: {
          content: draftEditorBody,
          message: {
            subject: draftEditorSubject,
          },
        },
      });
      setDraftEditorDraft(null);
      setDraftEditorSubject(null);
      setDraftEditorBody(null);
      setHasDraftChanged(false);
    } catch (err) {
      console.error(err);
      alert(`Failed to save draft changes: ${err.message}`);
    }
  }, [draftEditorDraft, draftEditorSubject, draftEditorBody, hasDraftChanged]);

  if (status === 'loading') {
    return <h1>loading</h1>;
  }

  return (
    <Fragment>
      <PageHeader
        actions={[<SettingsButton />, <NewButton />]}
        title={<PageTitle value="Outreach emails" />}
      />
      <div >
      <div className={container}>
        <div className={sidebar}>
          <Sidebar showHelp items={sidebarItems} />
        </div>
        <div  className={wrapper}>
        <Popup open={!!draftEditorDraft}>
          <div className={popupWrapper}>
            <div className={`shadow rounded-b ${popupContainer}`}>
              <OutsideClickHandler
                disabled={saveStatus === 'loading'}
                onOutsideClick={onOutsideClick}
              >
                <div className="flex justify-between m-4 content-center">
                  <div className="flex text-sm">
                    <p className="mr-6">
                      <strong>To: </strong>
                      {get(draftEditorDraft, 'detail.message.to')}
                    </p>
                    <p>
                      <strong>From: </strong>
                      {get(draftEditorDraft, 'detail.message.from')}
                    </p>
                  </div>
                  <div>
                    <a
                      className="mr-4 text-blue-600 underline cursor-pointer"
                      onClick={onSaveAndClose}
                    >
                      Save and close
                    </a>
                    <button onClick={alert} type="button">
                      <FontAwesomeIcon icon="trash-alt" />
                    </button>
                  </div>
                </div>
                <div className="border-t border-l border-r border-solid border-gray-400 p-4 rounded-t">
                  <input
                    className="w-full"
                    onChange={(e) => onSubjectChange(e.target.value)}
                    placeholder="Subject"
                    value={draftEditorSubject}
                  />
                </div>
                <TextEditor
                  content={draftEditorBody}
                  dataOptions={mappedTraits}
                  hasData
                  onChange={onBodyChange}
                />
                <div className="flex justify-end m-4 content-center">
                  <Button onClick={alert} type="button" variant="primary">
                    <span className="mr-3">Send now</span>{' '}
                    <FontAwesomeIcon icon="angle-right" />
                  </Button>
                </div>
              </OutsideClickHandler>
            </div>
          </div>
        </Popup>
           {tab === STEPS.EMAILS ? (
              <Emails />
            ) : (
              <ReadyToSend 
                  onEdit={onEdit} onDelete={onDelete} emails={emails}
               />
            )} 
        </div>
      </div>
      </div>
    </Fragment>
  );
};

const popupWrapper = _css`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  display: flex !important;
`;

const container = _css`
  display: flex;
  margin: 30px;
`;

const sidebar = _css`
  lex: 1;
  padding-right: 30px;
`;

const wrapper = _css`
  flex: 3;
  margin-top: -40px;
`;

const popupContainer = _css`
  margin: auto;
  width: 80vw;
  background: #ffffff;
`;

const navbar = _css`
  border-top: 1px solid #DCDCDC;
`;

const navbarContent = _css`
  padding: 0 30px;
  display: flex;
`;

const tabStyles = _css`
  padding: 16px 10px;
  text-align: center;
  cursor: pointer;
`;

const active = _css`
  border-bottom: 2px solid #4a90e1;
  color: #4a90e1;
`;

const Title = (props) => (
  <Subheading
    css={{
      margin: '30px 0 20px 0',
      width: '100%',
    }}
    {...props}
  />
);

export default Index;
