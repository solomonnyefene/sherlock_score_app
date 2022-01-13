import React from 'react';
import { observer } from 'mobx-react';
import debounce from 'lodash/debounce';
import some from 'lodash/some';
import api from 'api';
import { injectStores } from 'lib/stores';
import Results from 'features/global_search/components/results';
import styles from './index.module.scss';
import TextInput from 'components/core/text_input';
import Popup from 'components/popup';
import NotFound from '../components/not_found';

const stores = {
  scoresStore: 'scoresStore',
};

export default
@injectStores(stores)
@observer
class GlobalSearchContainer extends React.Component {
  state = {
    loading: false,
    results: null,
    isSearch: false,
  };

  search(query) {
    if (!query) {
      return this.setState({ results: [] });
    }

    const { currentScoreId } = this.props.scoresStore;
    const escapedQuery = window.encodeURIComponent(query);
    const url = `/app/scores/${currentScoreId}/globosearches/${escapedQuery}`;

    this.setState({ loading: true });
    api.get(url).then((results) =>
      this.setState({
        results,
        loading: false,
        open: some(results, 'length'),
        isSearch: true,
      })
    );
  }

  debouncedSearch = debounce(this.search, 500);

  updateQuery = (query) => this.debouncedSearch(query);

  openResults = () => {
    this.setState({ open: true });
  };

  closeResults = () => {
    this.setState({ open: false, isSearch: false });
  };
  render() {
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

        {this.state.isSearch && open && (
          <Popup open={true} onOutsideClick={this.closeResults}>
            <div className={styles.results}>
              <Results
                results={results}
                closeResults={this.closeResults}
                lookback={this.props.scoresStore.currentScore.lookback}
              />
            </div>
          </Popup>
        )}
        {this.state.isSearch && !open && (
          <Popup open={true} onOutsideClick={this.closeResults}>
            <div className={styles.results}>
              <NotFound close={this.closeResults} />{' '}
            </div>
          </Popup>
        )}
      </div>
    );
  }
}
