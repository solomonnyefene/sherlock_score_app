import React from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import Sidebar from '../../components/show/sidebar'
import Step from '../../components/show/step'
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button';
import BigButtonList from 'components/big_button_list';
import SlackLogo from '../../assets/slack.svg';

import styles from './details.scss';

const CHANNELS = [
  {
    title: 'Slack',
    icon: <img src={SlackLogo} />,
    subtitle: 'Sent to a Slack channel'
  }, {
    title: 'Email',
    icon: <FontAwesomeIcon icon="envelope" />,
    subtitle: 'Sent to email address(es)'
  }
];

@observer
class AlertDetails extends React.Component {
  render() {
    const title = (
      <PageTitle placeholder="Name your alert" badges={[{text: 'Draft', type: 'inverted'}]} editable />
    );

    const actions = [
      <Button
        key="save"
        children="Save and exit"
        className={styles.saveButton}
      />
    ];

    return (
      <div className={styles.container}>
        <div>
          <PageHeader title={title} actions={actions}/>
        </div>
        <div className={styles.content}>
          <div className={styles.sidebar}>
            <Sidebar />
          </div>
          <div className={styles.steps}>
            <Step number={1} title="Channel" sections={[{
              title: 'Where would you like to receive the alert?',
              content: <BigButtonList buttons={CHANNELS}/>
            }, {
              title: 'Select a Slack channel',
              content: <div />
            }]} />
          </div>
        </div>
      </div>

    );
  }
}

export default AlertDetails;