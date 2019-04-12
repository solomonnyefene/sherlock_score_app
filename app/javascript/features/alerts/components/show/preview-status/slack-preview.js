import React, { Component } from "react";
import classnames from "classnames";
import _ from "lodash";
import Remarkable from "remarkable";
import styles from "./slack-preview.scss";
import Logo from "./logo-sherlock.png";

// https://api.slack.com/docs/message-formatting

const normalizeLink = text =>
  text.replace(/<(.*?)>/, link =>
    link
      .split("|")
      .reduce((prev, next, index) => {
        if (index === 0) return prev.concat(`(${next})`);
        if (index === 1) return `[${next}]`.concat(prev);
      }, "")
      .replace(/<|>/g, "")
  );

const BotLabel = ({ isBot, className }) =>
  isBot && <span className={className}>BOT</span>;

const Message = ({ text, md }) =>
  text && (
    <div
      className={styles.message}
      dangerouslySetInnerHTML={{
        __html: md.render(normalizeLink(text))
      }}
    />
  );

const user = {
  realName: "Sherlock",
  profile: {
    image: Logo
  },
  isBot: true
};

export default ({ message, className }) => {
  const md = new Remarkable({
    breaks: true,
    linkify: true
  });

  const renderAttachmentAuthorIcon = attachment => {
    if (
      !attachment.hasOwnProperty("author_icon") ||
      !attachment.hasOwnProperty("author")
    ) {
      return;
    }

    if (attachment.hasOwnProperty("author_link")) {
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
    if (attachment.hasOwnProperty("title_link")) {
      return (
        <a className={styles.link} href={attachment.title_link}>
          {attachment.title}
        </a>
      );
    } else {
      return attachment.title;
    }
  };

  const chunkFields = fields => {
    const chunks = [];
    for (let i = 0; i < fields.length; ) {
      const field = fields[i];
      const nextField = fields[i + 1];
      if (field.short && nextField && nextField.short) {
        chunks.push([field, nextField]);
        i += 2;
      } else {
        chunks.push([field]);
        ++i;
      }
    }
    return chunks;
  };

  const renderFieldChunk = chunk => {
    return chunk.map((field, index) => {
      return (
        <div key={index} className={styles.field}>
          <div className={styles.title}>{field.title}</div>
          <div className={styles.value}>
            {field.value.split("\n").map((item, index) => (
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
    if (!attachment.hasOwnProperty("fields")) {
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
    if (!attachment.hasOwnProperty("image_url")) {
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
      attachment.hasOwnProperty("image_url") ||
      !attachment.hasOwnProperty("thumb_url")
    ) {
      return;
    }

    return (
      <img className={styles.attachmentThumb} src={attachment.thumb_url} />
    );
  };
  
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
              __html: md.render(attachment.pretext || "")
            }}
          />
          <div className={styles.attachmentContainer}>
            <div
              className={styles.attachmentBar}
              style={
                attachment.hasOwnProperty("color") && {
                  backgroundColor: attachment.color
                }
              }
            />
            <div className={styles.attachmentBody}>
              {renderAttachmentThumbnail(attachment)}
              <div className={styles.author}>
                {renderAttachmentAuthorIcon(attachment)}
                {attachment.hasOwnProperty("author_name") && (
                  <AttachmentAuthor
                    authorName={attachment.author_name}
                    authorLink={attachment.author_link}
                  />
                )}
              </div>
              <div className={styles.title}>
                {renderAttachmentTitle(attachment)}
              </div>
              <div
                className={styles.text}
                dangerouslySetInnerHTML={{
                  __html: md.render(normalizeLink(attachment.text) || "")
                }}
              />
              {renderFields(attachment)}
              {renderAttachmentImage(attachment)}
            </div>
          </div>
        </div>
      );
    });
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
          <Message text={message.text} md={md} />
          {renderAttachments()}
        </div>
      </div>
    </div>
  );
};
