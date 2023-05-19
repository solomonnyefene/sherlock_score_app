import React from 'react';
import PropTypes from 'prop-types';
import MaterialIcon from 'material-icons-react';

import styles from './actions.module.scss';
import Dropdown from 'components/menu_dropdown';

const Button = (
  <div className={styles && styles.button}>
    More
    <MaterialIcon icon="arrow_drop_down" size={22} />
  </div>
);

const Actions = ({ actions }) => (
  <div className={styles && styles.container}>
    <Dropdown
      openLeft
      key="dropdown"
      leftOffset="-160px"
      options={actions}
      buttonComponent={Button}
    />
  </div>
);

Actions.propTypes = {
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      onPress: PropTypes.func.isRequired
    })
  ).isRequired
};

export default Actions;
