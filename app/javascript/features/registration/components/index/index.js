import React from 'react';

import styles from './index.scss';
import plaid from '../../../../../assets/images/onboarding_plaid.png';
import SidePanelContainer from 'features/registration/components/shared/side_panel_container';

class Index extends React.Component {
  render() {
    return (
      <SidePanelContainer img={plaid} />
    );
  };
}

export default Index;
