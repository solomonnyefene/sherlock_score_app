import React from 'react';
import Modal from 'react-modal';
import Button from 'components/button_with_icon';
import channelService from './channel_service';
import styles from './segment.module.scss';
import Input from 'components/input';
import api from '../../../../../../javascript/api';

import {
  Section,
  SectionTitle,
  SectionContent,
} from 'features/actions/components/show/step';
import { Link } from 'react-router-dom';
import { useMutation } from 'react-query';
const Loading = () => (
  <Section>
    <SectionTitle>Loading Segment integration...</SectionTitle>
  </Section>
);

const MissingSegmentIntegration = () => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  return (
    <Section>
      <SectionContent>
        <form action="/destinations/auth/segment" method="post">
          <input name="authenticity_token" type="hidden" value={token} />
          <Button
            css={{
              marginTop: 20,
            }}
            variant="primary"
          >
            Add Sherlock to your Segment workspace
          </Button>
        </form>
      </SectionContent>
    </Section>
  );
};
const setWriteKey = (key, stepData, setIsOpened, setLoading) => {
  setLoading(true);
  console.log('CALLING SETTT>>>>');
  api
    .put(
      `/app/connection_authorizations/${stepData?.value?.connectionAuthorizationId}`,
      {
        metadata: { write_key: key },
      }
    )
    .then((response) => {
      const newStepData = {
        ...stepData.value,
        writeKey: response?.metadata?.write_key,
      };
      console.log('SETTING DATA', newStepData);
      stepData.setValue(newStepData);
      setLoading(false);
      setIsOpened(false);
    });
};

const NoWriteKey = (props) => {
  const [isOpened, setIsOpened] = React.useState(false);
  const [isLoading, setLoading] = React.useState(false);
  const [key, setKey] = React.useState(null);
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  return (
    <Section>
      <Modal
        className="p-4 mt-2 mr-1 bg-white border border-gray-400 border-solid rounded shadow-lg"
        isOpen={isOpened}
        onRequestClose={() => setIsOpened(false)}
        overlayClassName="fixed flex justify-center items-center inset-0"
      >
        <div style={{ width: 500 }}>
          <Section>
            <SectionTitle>Write Actions to Segment</SectionTitle>
            <div
              className="mb-5"
              //  style={styles.body}
            >
              <p className={styles.copyText}>
                In order to send Action data back to segment, you need to
                provide Sherlock with your Segment Write Key. You can find
                that&nbsp;
                <a
                  href={`https://segment.com/docs/connections/find-writekey/`}
                  style={{ color: '#2a73a1' }}
                  target="_blank"
                >
                  <b>here</b>
                </a>
              </p>
            </div>
            <SectionTitle marginBottom="0px">
              Enter Segment Write Key:
            </SectionTitle>
            <SectionContent marginBottom="0px">
              <Input
                value={key || ''}
                onChange={(event) => setKey(event.target.value)}
                css={{ fontSize: 16, width: '100%', marginTop: '15px' }}
              />
            </SectionContent>
          </Section>
          <div className={styles.btnsWrap}>
            <Button
              // className="mt-1 btn"
              className={styles.btn}
              variant="default"
              onClick={() => setIsOpened(false)}
            >
              Cancel
            </Button>
            <Button
              // className="mt-1 btn"
              disabled={key === null || isLoading}
              className={styles.btn}
              variant="primary"
              onClick={() =>
                setWriteKey(key, props.stepData, setIsOpened, setLoading)
              }
            >
              Save
            </Button>
          </div>
        </div>
      </Modal>
      <SectionContent>
        <Button
          className={styles.actionBtn}
          onClick={(e) => setIsOpened(true)}
          variant="primary"
        >
          Set Write Key
        </Button>
        <p>&nbsp;</p>
        <p className={styles.copyText}>
          In order to send Action data back to Segment, you need to provide
          Sherlock with your Segment Write Key. You can find that{' '}
          <a
            href={`https://segment.com/docs/connections/find-writekey/`}
            style={{ color: '#2a73a1' }}
            target="_blank"
          >
            <b>here</b>
          </a>
          .
        </p>
      </SectionContent>
    </Section>
  );
};

export default ({ stepData, stepProgress }) => {
  const segment = channelService[stepData.value.key](stepData, stepProgress);
  console.log('THIS IS WRITEKEY', stepData?.value?.writeKey);
  if (segment && segment.isError) {
    return <MissingSegmentIntegration />;
  }

  if (segment && (segment.isLoading || segment.isEmpty)) {
    return <Loading />;
  }

  if (
    stepData?.value?.writeKey == undefined ||
    stepData?.value?.writeKey == null ||
    stepData?.value?.writeKey == ''
  ) {
    return <NoWriteKey stepData={stepData} />;
  }

  return null;
};
