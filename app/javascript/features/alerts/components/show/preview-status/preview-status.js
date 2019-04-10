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
import AddToSlackButton from "features/alerts/assets/slack.svg";

export default ({ onSave }) => {
  return (
    <StepBox>
      <StepBoxHeader title="Preview & Status" number={4} done={true} />
      <Section>
        <div className={styles.sections}>
          <div>
            <SectionTitle>Slack Preview</SectionTitle>
            <SectionContent>
              <div className={styles.boxPreview}>
                <div>
                  <figure className={styles.image}>
                    <img src={AddToSlackButton} />
                  </figure>
                </div>
                <div>
                  <div className={styles.boxTitle}>
                    <strong>Sherlock</strong>
                    <span>
                      BOT <time>8:10AM</time>
                    </span>
                  </div>
                  <div className={styles.boxStatus}>
                    <a href="#">[account names]</a>'s score
                  </div>
                  <div className={styles.boxLog}>
                    {[1, 2, 3].map(e => (
                      <div>
                        <strong>Account score:</strong>{" "}
                        <span>[account score]</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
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
                className={detailsStyles.saveButton}
                onClick={onSave}
              />
            </SectionContent>
          </div>
        </div>
      </Section>
    </StepBox>
  );
};
