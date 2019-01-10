import React from 'react';

import styles from './index.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import SidePanel from 'features/registration/components/side_panel';

class Index extends React.Component {
  render() {
    return (
      <div className={styles.container}>
        <SidePanel>
          <img src={plaid} />
        </SidePanel>
      </div>
    );
  };
}

export default Index;
