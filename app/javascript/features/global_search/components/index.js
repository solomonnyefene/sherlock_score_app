import React from 'react';

import PopupInput from 'components/core/popup_input';
import Table from 'features/global_search/containers/table';
import styles from './index.scss';

export default class GlobalSearchComponent extends React.Component {
  render() {
    return (
      <div className={styles.container}>
        <PopupInput
          placeholder="Search users, accounts or events..."
          inline
        >
          <div className={styles.results}>
            <Table />
          </div>
        </PopupInput>
      </div>
    )
  }
}
