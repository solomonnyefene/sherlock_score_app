import React from 'react';
import SlackLogo from 'features/actions/assets/slack';
import IntercomLogo from 'features/actions/assets/intercom';
import HubspotLogo from 'features/actions/assets/hubspot';
import WebhookLogo from 'features/actions/assets/webhook';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import styles from './get_icon.module.scss';
import classNames from 'classnames';
import {SegmentLogoSmall as SegmentLogo} from '../assets/segment';

const All = (type) => {
  switch (type) {
    case 'score':
      return ['fas', 'circle-notch'];
    case 'new_user':
      return ['fas', 'user-plus'];
    case 'activation_rate':
      return ['fas', 'check-circle'];
    case 'segment':
      return ['fas', 'door-open'];
    case 'email':
      return ['fas', 'envelope'];
    case 'realtime':
    case 'create_task':
      return ['fas', 'bolt'];
    case 'daily':
      return ['fas', 'calendar-alt'];
    case 'custom':
      return ['fas', 'cog'];
  }
};

const Component = ({ type, size }) => (
  <FontAwesomeIcon
    icon={All(type)}
    className={classNames(styles[size], styles[type])}
  />
);

const channel = (type) => {
  switch (type) {
    case 'slack':
      return (
        <div className={styles.image}>
          <SlackLogo />
        </div>
      );
    case 'intercom':
      return (
        <div className={styles.image}>
          <IntercomLogo />
        </div>
      );
    case 'hubspot':
      return (
        <div className={styles.image}>
          <HubspotLogo />
        </div>
      );
    case 'email':
      return (
        <FontAwesomeIcon
          icon={All(type)}
          style={{
            fontSize: '18px',
            marginTop: '2px',
          }}
        />
      );
    case 'webhook':
      return (
        <div className={styles.image}>
          <WebhookLogo />
        </div>
      );
     case 'segment':
        return (
          <div className={styles.image}>
           <SegmentLogo height={17} />
          </div>
        );
  }
};

export default {
  channel,
  All,
  Component,
};
