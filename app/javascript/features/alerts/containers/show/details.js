import React from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import Sidebar from '../../components/show/sidebar'
import Step from '../../components/show/step'
import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button';
import Channel from '../../components/show/channel';
import Trigger from '../../components/show/trigger';
import Frequency from '../../components/show/frequency';

import styles from './details.scss';

const STEPS = [
  {
    key: 'channel',
    name: 'Channel',
  },
  {
    key: 'trigger',
    name: 'Trigger',
  },
  {
    key: 'frequency',
    name: 'Frequency',
  },
];

@observer
class AlertDetails extends React.Component {
  state = {
    progress: {
      channel: false,
      trigger: false,
      frequency: false,
    },
  };

  buildSidebar = () => (
    STEPS.map(step => ({ ...step, done: this.state.progress[step.key] }))
  );

  handleProgressUpdate(step, update) {
    this.setState({
      progress: { ...this.state.progress, [step]: update.done }
    });
  }

  render() {
    const title = (
      <PageTitle
        placeholder="Name your alert"
        badges={[{text: 'Draft', type: 'inverted'}]}
        editable
      />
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
            <Sidebar items={this.buildSidebar()} />
          </div>
          <div className={styles.steps}>
            <Channel
              onProgressUpdate={data => (
                this.handleProgressUpdate('channel', data)
              )}
            />
            <Trigger
              onProgressUpdate={data => (
                this.handleProgressUpdate('trigger', data)
              )}
            />
            <Frequency
              onProgressUpdate={data => (
                this.handleProgressUpdate('frequency', data)
              )}
            />
          </div>
        </div>
      </div>

    );
  }
}

export default AlertDetails;