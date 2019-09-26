import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import Field from './field';
import Notice from 'components/core/notice';
import { titleize } from 'util/format';
import { put } from 'util/request_helpers';
import styles from './tabs.module.scss';

class ProfileTab extends Component {
  static propTypes = {
    history: PropTypes.object.isRequired
  };

  static contextTypes = {
    user: PropTypes.object.isRequired
  };

  _renderField(props) {
    return <Field {...props} />;
  }

  _editWithDevise() {
    window.location.href = '/users/edit';
  }

  render() {
    const { history } = this.props;
    const { user } = this.context;
    const fields = [
      {
        key: 'name',
        field: 'Name',
        value: user.name,
        isEditable: true,
        onClick: () => this._editWithDevise()
      },
      {
        key: 'email',
        field: 'Email',
        value: user.email,
        isEditable: true,
        onClick: () => this._editWithDevise()
      },
      {
        key: 'password',
        field: 'Password',
        value: '**********',
        isEditable: true,
        onClick: () => this._editWithDevise()
      }
    ];

    return (
      <div className={styles.container}>
        <Notice ref={notice => (this._notice = notice)} />
        <h2 className={styles.header}>My Profile</h2>
        <ul>{fields.map(this._renderField)}</ul>
      </div>
    );
  }
}

export default withRouter(ProfileTab);
