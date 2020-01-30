import React, { useState, useEffect } from 'react';
import classnames from 'classnames';
import last from 'lodash/last';

import styles from './slack_preview.module.scss';
import Logo from '../../../../../../assets/images/yellowbug.png';
import Button from 'components/button_with_icon';
import TraitsPreviewEdit from './traits_preview_edit';

// https://api.slack.com/docs/message-formatting

const renderMd = text =>
  text
    .replace(/<([^\|]*)\|([^>]*)>/g, (_, href, title) => `<a>${title}</a>`)
    .replace(/\*([^\*]*)\*/g, (_, title) => `<strong>${title}</strong>`)
    .replace(/\b_([^\_]*)_\b/g, (_, title) => `<i>${title}</i>`)
    .replace(/\n/g, '<br />');

const BotLabel = ({ isBot, className }) =>
  isBot && <span className={className}>BOT</span>;

const Message = ({ text }) =>
  text && (
    <div
      className={styles.message}
      dangerouslySetInnerHTML={{
        __html: renderMd(text)
      }}
    />
  );

const user = {
  realName: 'Sherlock',
  profile: {
    image: Logo
  },
  isBot: true
};

export default ({
  message,
  className,
  traits,
  isEdit,
  displayTraits,
  onChangeTraits,
  analyticsTrack
}) => {
  const [state, setState] = useState({
    edit: false,
    traits: displayTraits || []
  });

  useEffect(() => {
    if (!isEdit) {
      setState({ edit: false });
    }
  }, [isEdit]);

  const handleButtonClick = () => {
    const { edit } = state;

    analyticsTrack(edit ? 'Alert traits saved' : 'Alert traits edited');
    setState({ edit: !edit });
  };

  const renderAttachmentAuthorIcon = attachment => {
    if (
      !attachment.hasOwnProperty('author_icon') ||
      !attachment.hasOwnProperty('author')
    ) {
      return;
    }

    if (attachment.hasOwnProperty('author_link')) {
      return (
        <a className={styles.authorIcon} href={attachment.author_link}>
          <img src={attachment.author_icon} />
        </a>
      );
    } else {
      return <img className={styles.authorIcon} src={attachment.author_icon} />;
    }
  };

  const renderAttachmentTitle = attachment => {
    if (attachment.hasOwnProperty('title_link')) {
      return (
        <a className={styles.link} href={attachment.title_link}>
          {attachment.title}
        </a>
      );
    } else {
      return attachment.title;
    }
  };

  const chunkFields = fields =>
    fields.reduce((chunkArray, currentField) => {
      const lastChunk = last(chunkArray);
      if (!lastChunk || lastChunk.length > 1) {
        return [...chunkArray, [currentField]];
      }

      if (lastChunk[0].short && currentField.short) {
        return [...chunkArray.slice(-1), [...lastChunk, currentField]];
      }
    }, []);

  const renderFieldChunk = chunk => {
    return chunk.map((field, index) => {
      return (
        <div key={index} className={styles.field}>
          <div className={styles.title}>{field.title}</div>
          <div className={styles.value}>
            {field.value.split('\n').map((item, index) => (
              <span key={index}>
                {item}
                <br />
              </span>
            ))}
          </div>
        </div>
      );
    });
  };

  const renderFields = attachment => {
    if (!attachment.hasOwnProperty('fields')) {
      return;
    }
    return chunkFields(attachment.fields).map((chunk, index) => {
      return (
        <div key={index} className={styles.fieldChunkContainer}>
          {renderFieldChunk(chunk)}
        </div>
      );
    });
  };

  const renderAttachmentImage = attachment => {
    if (!attachment.hasOwnProperty('image_url')) {
      return;
    }

    return (
      <img className={styles.attachmentImage} src={attachment.image_url} />
    );
  };
  const AttachmentAuthor = ({ authorName, authorLink }) =>
    authorLink ? (
      <a className={styles.link} href={authorLink}>
        {authorName}
      </a>
    ) : (
      authorName
    );

  const renderAttachmentThumbnail = attachment => {
    if (
      attachment.hasOwnProperty('image_url') ||
      !attachment.hasOwnProperty('thumb_url')
    ) {
      return;
    }

    return (
      <img className={styles.attachmentThumb} src={attachment.thumb_url} />
    );
  };

  const renderTextFields = attachment => (
    <div
      className={styles.text}
      dangerouslySetInnerHTML={{
        __html: renderMd(attachment.text || '')
      }}
    />
  );

  const renderAttachments = () => {
    if (!message.attachments) {
      return;
    }
    return message.attachments.map((attachment, index) => {
      return (
        <div key={index} className={styles.attachment}>
          <div
            className={styles.pretext}
            dangerouslySetInnerHTML={{
              __html: renderMd(attachment.pretext || '')
            }}
          />
          <div className={styles.attachmentContainer}>
            <div
              className={styles.attachmentBar}
              style={
                attachment.hasOwnProperty('color') && {
                  backgroundColor: attachment.color
                }
              }
            />
            <div className={styles.attachmentBody}>
              {renderAttachmentThumbnail(attachment)}
              <div className={styles.author}>
                {renderAttachmentAuthorIcon(attachment)}
                {attachment.hasOwnProperty('author_name') && (
                  <AttachmentAuthor
                    authorName={attachment.author_name}
                    authorLink={attachment.author_link}
                  />
                )}
              </div>
              <div className={styles.title}>
                {renderAttachmentTitle(attachment)}
              </div>
              {state.edit ? (
                <TraitsPreviewEdit
                  traits={traits}
                  displayTraits={displayTraits}
                  onChangeTraits={onChangeTraits}
                />
              ) : (
                renderTextFields(attachment)
              )}
              {renderFields(attachment)}
              {renderAttachmentImage(attachment)}
            </div>
          </div>
        </div>
      );
    });
  };

  const renderEditButton = () => {
    const { edit } = state;

    return isEdit ? (
      <Button
        className={styles.editButton}
        varienty={edit ? 'primary' : 'grey'}
        onClick={handleButtonClick}
      >
        {`${edit ? 'Save' : 'Edit'} fields`}
      </Button>
    ) : null;
  };

  return (
    <div className={classnames(className, styles.slackMessagePreview)}>
      <div className={styles.messageGutter}>
        <img className={styles.botIcon} src={user.profile.image} />
      </div>
      <div className={styles.messageContent}>
        <div className={styles.header}>
          <span className={styles.botName}> {user.realName} </span>
          <BotLabel className={styles.botLabel} isBot={user.isBot} />
          <span className={styles.timestamp}>4:00 PM</span>
        </div>
        <div className={styles.body}>
          <Message text={message.text} />
          {renderAttachments()}
          {renderEditButton()}
        </div>
      </div>
    </div>
  );
};
