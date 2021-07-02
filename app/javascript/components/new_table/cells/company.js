import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';

import Avatar from '../../avatar';
import styles from './identity.module.scss';
import theme from '../../../theme';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class Company extends Component {
  static defaultProps = {
    onClick: () => {},
  };

  render() {
    let {
      value: { display_name, id, name } = {},
      scoresStore,
      onClick,
    } = this.props;

    name = display_name || name;

    return (
      <div className="flex items-center justify-center">
        <Link
          className="flex flex-1 items-center truncate"
          onClick={onClick}
          to={`/scores/${scoresStore.currentScoreId}/accounts/${id}`}
        >
          <Avatar
            email={
              name
                ? `@${name.toLowerCase().replace(/ /g, '')}.com`
                : 'unknown@sherlockscore.com'
            }
          />
          <p className="m-0 text-gray-600 text-sm truncate">
            {display_name || name}
          </p>
        </Link>
      </div>
    );
  }
}

export default Company;
