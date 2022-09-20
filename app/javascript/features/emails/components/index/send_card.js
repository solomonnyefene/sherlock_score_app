import React, { useState, useEffect } from 'react';
import moment from 'moment';
import styled from '@emotion/styled';
import Button from 'components/button_with_icon';
import { useMutation, queryCache } from 'react-query';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import api from '../../../../api';
import { get } from 'lodash';
import cx from 'classnames';
import { _css } from 'components/styling';
import ReactTooltip from 'react-tooltip';
import Dialog from './../../../../components/dialog'

const TWO_DAYS_IN_SECONDS = 172800;
const SCHEDULED = 'scheduled';
const DELETED = 'deleted';
const STALE_MESSAGE_WARNING = `
  This draft's body will be updated to reflect any template changes shortly. When sending this
  email, Sherlock will use the template and most recent merge tag values to build the body.
`;
const STALE_TRAIT_WARNING = `
  The merge tags used in this draft may not reflect the most recent values associated with this
  user. When sending the email, Sherlock will use the most recent merge tag values.
`;
const DELETE_CONFIRM_MESSAGE = 'Are you sure you want to delete this draft?'

const updateStatus = ({ alert_id, refreshed_at, subject_id, status }) =>
  api.patch(`/app/target_executions/${alert_id}`, {
    alert_id,
    refreshed_at,
    subject_id,
    status,
  });

export default (props) => {
  const {
    onEdit,
    email,
    created_at,
    alert_id,
    refreshed_at,
    subject_id,
    detail: {
      content_ts,
      message_ts,
      message: { name, to, from, subject, body } = {},
    } = {},
  } = props;

  const [count, setCount] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] =  useState(false)
  const [mutate, { status }] = useMutation(updateStatus, {
    onSuccess: () => {
      queryCache.refetchQueries('outreachDrafts');
    },
  });

  useEffect(() => {
    const mainDiv = document.getElementById('email-body-wrap');
    const count =  mainDiv.getElementsByTagName('div').length;
    setCount(count);
  }, [])

  const onSend = async (status) => {

    try {
      const data = await mutate({
        status,
        alert_id,
        refreshed_at,
        subject_id,
      });
    } catch (err) {
      console.error(err);
      alert('Failed to send draft: ${err.message}');
    }
  };

  const now = Math.floor(Date.now() / 1000);

  let warning, tooltip;
  if (content_ts !== message_ts) {
    warning = 'Stale draft warning';
    tooltip = STALE_MESSAGE_WARNING;
  } else if (now - message_ts >= TWO_DAYS_IN_SECONDS) {
    warning = 'Stale merge tag warning';
    tooltip = STALE_TRAIT_WARNING;
  }

  return (
    <div>
      <ReactTooltip />
      <Header className='mb-5, mt-5'>
        <AlignCenter>
          <Circle />
          <span className='mb-4 mt-4'>
            <b>{get(email, 'name', 'Unknown')}</b>
            <b> from {from}</b>
          </span>
        </AlignCenter>
        <div className="text-sm mt-4">
          {`Created: ${moment(created_at * 1000).format('MMMM DD, YYYY')}`}
        </div>
      </Header>
      <Content>
        <ContentHeader className="bg-sherlockBlue text-gray-300">
          <a className='mr-3' onClick={() => onEdit(props)}>Edit</a>
          <Button
            onClick={() => onSend(SCHEDULED)}
            type="button"
            variant="primary"
            style={{ minHeight: 'unset', margin: '0 8px' }}
          >
            Send
          </Button>
          <button onClick={() => setOpen(true)} type="button">
            <FontAwesomeIcon icon="trash-alt" className='ml-4' />
          </button>
        </ContentHeader>
        <Body>
          <Subject>
            <div>
              <b>To:</b>
              <span>{to}</span>
            </div>
          </Subject>
          <Subject>
            <div className="flex justify-between">
              <div>
                <b className='mr-2'>Subject:</b>
                <span>{subject}</span>
              </div>
              {!!warning && (
                <div data-tip={tooltip}>
                  <FontAwesomeIcon
                    className="text-xs"
                    icon="exclamation-triangle"
                  />
                  <span class="text-xs ml-1">{warning}</span>
                </div>
              )}
            </div>
          </Subject>
          <div id="email-body-wrap" class={cx(contentClass, { [contentExpandedClass]: expanded })}>
            <div dangerouslySetInnerHTML={{ 
              __html:  expanded? body  :`${ body.substring(0, 570 )}` }} 
            />
          </div>
        </Body>
          {
            count >= 5  && 
            <div
              onClick={() => setExpanded(!expanded)}
              className="w-full bg-gray-100 py-2 cursor-pointer content-center justify-center  flex"
            >
              <span>{expanded ? 'Show less' : 'Show more'}</span>
              <FontAwesomeIcon
                className="ml-2"
                icon={expanded ? 'angle-up' : 'angle-down'}
              />
            </div>
          }
      </Content>
      <Dialog
        title="Confirm"
        message={DELETE_CONFIRM_MESSAGE}
        opened={open}
        onConfirm={() => onSend(DELETED)}
        onClose={() => setOpen(false)}/>
    </div>
  );
};

const contentClass = _css`
  overflow: scroll;
  height: 100px;
  padding-bottom: 16px;
  transition: height 0.5s cubic-bezier(0, 1, 0, 1);
`;

const contentExpandedClass = _css`
  overflow: hidden;
  min-height: 100px;
  height: auto;
  transition: height 0.5s cubic-bezier(0, 1, 0, 1);
`;

const Subject = styled.div`
  width: 100%;
  border-bottom: 1px solid #dcdcdc;
  padding: 8px 0;
  margin-bottom: 8px;
`;

const Body = styled.div`
  display: flex;
  margin: 0 16px;
  flex-direction: column;
  padding: 16px 16px 0 16px;
`;

const AlignCenter = styled.div`
  display: flex;
  align-items: center;
`;

const ContentHeader = styled(AlignCenter)`
  justify-content: flex-end;
  width: 100%;
  border-bottom: 1px solid #dcdcdc;
  padding: 16px;
`;

const Circle = styled.div`
    width: 8px;
    height: 8px;
    background-color: #f2e335;
    border-radius 50%;
    margin-right: 8px;
`;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  width: 75%;
  margin-bottom: 16px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
`;

const Content = styled.div`
  margin-top: 8px;
  background-color: #ffffff;
  border: 1px solid #dcdcdc;
  box-shadow: 0 4px 3px -3px #acacac;
  display: flex;
  flex-direction: column;
  width: 100%;
`;
