import React from "react";
import {
  StepBox,
  StepBoxHeader,
  Section,
  SectionTitle,
  SectionContent
} from "features/alerts/components/show/step";
import styles from "./preview-status.scss";
import detailsStyles from "../details.scss";
import { Badge, BADGE_TYPES } from "components/page_title";
import Button from "components/button_with_icon";
import SlackMessagePreview from "./slack-preview";
import useFecth, { method } from "util/hooks/useFecth";
import { alertsPreviewPath } from "./../../../routes/helpers";

export default ({ onSave, alert, isEdit, isNewAlert }) => {
  const slackMessageData = {};
  const [slackMessage, isLoading, isError] = useFecth(
    {
      method: method.POST,
      payload: alert,
      url: alertsPreviewPath()
    },
    slackMessageData
  );

  return (
    <StepBox>
      <StepBoxHeader
        title="Preview & Status"
        number={4}
        done={!isNewAlert || !isEdit}
      />
      <Section>
        {isEdit ? (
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
