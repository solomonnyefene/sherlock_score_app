import React from 'react';
import { observer } from 'mobx-react';
import debounce from 'lodash/debounce';
import some from 'lodash/some';

import { injectStores } from 'lib/stores';
import { get } from 'util/request_helpers';
import Results from 'features/global_search/components/results';
import styles from './index.module.scss';
import TextInput from 'components/core/text_input';
import Popup from 'components/popup';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
export default class GlobalSearchContainer extends React.Component {
  state = {
    loading: false,
    results: null,
  };

  search (query) {
    if (!query) {
      return this.setState({ results: [] });
    }

    const { currentScoreId } = this.props.scoresStore;
    const escapedQuery = window.encodeURIComponent(query);
    const url = `/app/scores/${currentScoreId}/globosearches/${escapedQuery}`;

    this.setState({ loading: true });
    get(url, results => (
      this.setState({ results, loading: false, open: some(results, 'length') })
    ));
  }

  debouncedSearch = debounce(this.search, 500);

  updateQuery = query => this.debouncedSearch(query);

  openResults = () => {
    this.setState({ open: true });
  };

  closeResults = () => {
    this.setState({ open: false });
  };

  render () {
    const { loading, results, open } = this.state;
    
    return (
      <div className={styles.container}>
        <TextInput
          className={styles.input}
          placeholder="Search users, accounts or events..."
          onChange={this.updateQuery}
          onFocus={this.openResults}
          loading={loading}
          inline
        />
        <Popup open={open} onOutsideClick={this.closeResults}>
          <div className={styles.results}>
            <Results
              results={results}
              closeResults={this.closeResults}
              lookback={this.props.scoresStore.currentScore.lookback}
            />
          </div>
        </Popup>
      </div>
    )
  }
}
