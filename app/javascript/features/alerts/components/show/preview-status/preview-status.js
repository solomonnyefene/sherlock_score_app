import React from "react";
import size from 'lodash/size';
import every from 'lodash/every';

import {
  StepBox,
  StepBoxHeader,
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import styles from "./preview-status.scss";
import { Badge, BADGE_TYPES } from "components/page_title";
import Button from "components/button_with_icon";
import SlackMessagePreview from "./slack-preview";
import useFecth, { method } from "util/hooks/useFecth";
import { alertsPreviewPath } from "./../../../routes/helpers";

const renderBadge = alert => {
  const type = size(alert) > 0
    ? alert.live ? 'active' : 'inactive'
    : 'inverted';

  const text = size(alert) > 0
    ? alert.live ? 'Live' : 'Paused'
    : 'Draft';

  return (
    <Badge
      text={text}
      type={BADGE_TYPES[type]}
      style={{ marginLeft: 10 }}
    />
  );
};

export default ({ alert, alertTitle, onSave, stepData, stepProgress }) => {
  let isError;
  let isLoading;
  let slackMessage;

  const slackMessageData = {};
  const showPreview = every(stepProgress, { value: true })
    && every(stepData, step => Boolean(step && step.value && step.value.key));

  if (showPreview) {
    const {
      channel: {
        value: {
          key: channel,
          slackChannel: {
            value: slack_channel_id,
          },
          connectionAuthorizationId: connection_authorization_id,
        },
      },
      frequency: {
        value: {
          key: frequency,
        },
      },
      trigger: {
        value: {
          key: type,
          scoreProfile: {
            value: customScoreId,
          } = {},
          custom: {
            scope: {
              value: customScope
            } = {},
            user: customUserFilter,
            group: customGroupFilter
          } = {},
          segment: {
            scope: segmentScope,
            score_id: segmentScoreId,
            id: segment_id,
          } = {},
        },
      },
    } = stepData;

    let customFilter = null;
    if (type === 'custom') {
      customFilter = customScope === 'user' ? customUserFilter : customGroupFilter;
    }
    if (customFilter && customFilter.type && customFilter.type.value) {
      customFilter = {
        type: customFilter.type.value,
        operands: customFilter.operands
      };
    }

    let scope = segmentScope || customScope;
    if (scope === 'group') {
      scope = 'account';
    }

    const payload = size(alert) > 0
      ? alert
      : {
        name: alertTitle.value || 'preview alert',
        type,
        scope,
        channel,
        score_id: segmentScoreId || customScoreId,
        frequency,
        segment_id,
        slack_channel_id,
        custom_filter: customFilter,
        connection_authorization_id,
      };

    [slackMessage, isLoading, isError] = useFecth(
      {
        payload,
        method: method.POST,
        url: alertsPreviewPath()
      },
      slackMessageData
    );
  }

  return (
    <StepBox>
      <StepBoxHeader
        title="Preview & Status"
        number={4}
        done={showPreview}
      />
      <Section>
        {!showPreview ? (
          <SectionTitle>
            Almost there! Finish configuring your alert.
          </SectionTitle>
        ) : (
          <div className={styles.sections}>
            <div>
              <SectionTitle>Slack Preview</SectionTitle>
              <SectionContent>
                {isLoading && <div>Loading...</div>}
                {isError && <div>Error</div>}
                {slackMessage && slackMessage.message && (
                  <SlackMessagePreview message={slackMessage.message} />
                )}
              </SectionContent>
            </div>
            <div>
              <SectionTitle>Status</SectionTitle>
              <SectionContent>
                <small>
                  <strong>This alert is currently</strong>
                  { renderBadge(alert) }
                </small>
                <p className={styles.text}>
                  When you save it, the alert will be updated to reflect your
                  changes.
                </p>
                <Button
                  key="save"
                  children={"Save and exit"}
                  varienty="primary"
                  onClick={() => onSave()}
                />
              </SectionContent>
            </div>
          </div>
        )}
      </Section>
    </StepBox>
  );
};
