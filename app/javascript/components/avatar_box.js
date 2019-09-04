import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classnames from 'classnames';
import unescape from 'unescape';
import map from 'lodash/map';
import isString from 'lodash/isString';

import { titleize } from 'util/format';
import Avatar from 'components/avatar';
import MenuDropdown from './menu_dropdown';
import Title from 'components/title';
import styles from './avatar_box.module.scss';

class AvatarBox extends Component {
  static propTypes = {
    ...Avatar.propTypes,
    subtitle: PropTypes.string,
    score: PropTypes.string
  };

  primaryAction = null;
  menuActions = [];

  componentWillReceiveProps({ actions }) {
    this.primaryAction = actions.find(action => action.primary);
    this.menuActions = actions.filter(action => !action.primary);
  }

  onPress = key => {
    const selectedAction = this.props.action.find(action => action.key === key);

    if (selectedAction && selectedAction.onPress) {
      selectedAction.onPress();
    }
  };

  renderExternalLink = () => {
    const { connectedUrls = {} } = this.props;

    const actions = map(connectedUrls, (url, key) => ({
      key,
      href: url,
      label: `View in ${titleize(key)}`,
    }));

    return Boolean(actions.length) ? (
      <div className={styles.externalLink}>
        <MenuDropdown
          options={actions}
          buttonComponent={(
            <i className="fa fa-external-link" />
          )}
        />
      </div>
    ) : null;
  };

  render() {
    let { title, subtitle } = this.props;
    title = isString(title) ? unescape(title) : title;
    subtitle = isString(subtitle) ? unescape(subtitle) : subtitle;

    const { primaryAction, menuActions } = this;

    const menu = !menuActions.length ? null : (
      <div className={styles.menuBtn}>
        <MenuDropdown options={menuActions} />
      </div>
    );

    const topButton = !primaryAction ? null : (
      <div
        onClick={primaryAction.onPress}
        className={classnames(styles.primaryBtn, primaryAction.className)}
      >
        <span>{primaryAction.label}</span>
      </div>
    );

    return (
      <div className={styles.container}>
        {topButton}
        <div className={styles.photoContainer}>
          {menu}
          {this.renderExternalLink()}
          <Avatar {...this.props} />
          <Title css={{ color: '#000' }}>{title}</Title>
          {subtitle ? <h2>{subtitle}</h2> : null}
        </div>
      </div>
    );
  }
}

export default AvatarBox;
