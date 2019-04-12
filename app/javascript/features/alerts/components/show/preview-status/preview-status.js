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

export default ({ alert, onSave, stepData, stepProgress }) => {
  let isError;
  let isLoading;
  let slackMessage;

  const slackMessageData = {};
  const showPreview = every(stepProgress, { value: true })
    && every(stepData, step => Boolean(step && step.value && step.value.key));

  console.log(stepData);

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
          segment: {
            scope,
            score_id,
            id: segment_id,
          },
        },
      },
    } = stepData;

    const payload = size(alert) > 0
      ? alert
      : {
        name: 'preview alert',
        type,
        scope,
        channel,
        score_id,
        frequency,
        segment_id,
        slack_channel_id,
        filter_definition: null,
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
                  <Badge
                    style={{ marginLeft: 10 }}
                    text="Live"
                    type={BADGE_TYPES.active}
                  />
                </small>
                <p className={styles.text}>
                  When you save it, the alert will be updated to reflect your
                  chnages.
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
