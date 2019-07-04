import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Link, withRouter } from 'react-router-dom';
import Select from 'components/select';
import MaterialIcon from 'material-icons-react';
import { injectStores } from 'lib/stores';
import styles from './header.module.scss';

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
@observer
class ScoreSelector extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  _handleChange (newId) {
    const { scoresStore, history } = this.props;

    scoresStore.currentScoreId = newId;
    history.push(`/scores/${newId}/dashboard`);
  }

  render () {
    const { scoresStore, history } = this.props;
    const scores = scoresStore.scores.items;
    const options = scores.map(score => ({ key: score.id, name: score.name }));
    const link = scoresStore.currentScoreId ?
      `/scores/${scoresStore.currentScoreId}/edit` :
      `/scores/new`;

    if (!options.length) {
      return null;
    }

    return (
      <div className={styles.score}>
        <Select
          valueClass={styles.select}
          options={options}
          onChange={newId => this._handleChange(newId)}
          value={scoresStore.currentScoreId}
          action="+ New score profile"
          onAction={() => history.push('/scores/new')}
        />
        <Link to={link}>
          <MaterialIcon icon="settings" size={20} color="#ACACAC" />
        </Link>
      </div>
    );
  }
}

export default ScoreSelector;
