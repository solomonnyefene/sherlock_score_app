import React from 'react';
import { observer } from 'mobx-react';
import debounce from 'lodash/debounce';
import some from 'lodash/some';

import { injectStores } from 'lib/stores';
import { get } from 'util/request_helpers';
import PopupInput from 'components/core/popup_input';
import Results from 'features/global_search/components/results';
import styles from './index.scss';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
export default class GlobalSearchComponent extends React.Component {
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
    get(url, results => this.setState({ results, loading: false }));
  }

  debouncedSearch = debounce(this.search, 500);

  updateQuery = query => this.debouncedSearch(query);

  render() {
    const { loading, results } = this.state;
    
    const anyResults = some(results, 'length');

    return (
      <div className={styles.container}>
        <PopupInput
          placeholder="Search users, accounts or events..."
          onChange={this.updateQuery}
          loading={loading}
          open={anyResults}
          inline
        >
          <div className={styles.results}>
            <Results results={this.state.results}/>
          </div>
        </PopupInput>
      </div>
    )
  }
}
