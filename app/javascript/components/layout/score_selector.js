import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Link, withRouter } from 'react-router-dom';
import Select from 'components/select';
import MaterialIcon from 'material-icons-react';
import { injectStores } from 'lib/stores';
import styles from './header.scss';

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
class ScoreSelector extends Component {
  static propTypes = {
    scoresStore: PropTypes.object.isRequired,
  };

  render () {
    const { scoresStore, history } = this.props;
    const scores = scoresStore.scores.items;
    const options = scores.map(score => ({ key: score.id, name: score.name }));

    if (!options.length) {
      return null;
    }

    return (
      <div className={styles.score}>
        <Select
          valueClass={styles.select}
          options={options}
          onChange={newId => scoresStore.currentScoreId = newId}
          value={scoresStore.currentScoreId}
          action="+ New score profile"
          onAction={() => history.push('/scores/new')}
        />
        <Link to={`/scores/${scoresStore.currentScoreId || 'new'}`}>
          <MaterialIcon icon="settings" size={20} color="#ACACAC" />
        </Link>
      </div>
    );
  }
}

export default ScoreSelector;
