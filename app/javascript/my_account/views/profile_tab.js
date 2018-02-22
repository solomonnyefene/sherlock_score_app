import React, { Component } from 'react';
import styles from './tabs.scss';
import { titleize } from 'util/format';

const FIELDS = ['name', 'email', 'password'];

class ProfileTab extends Component {
  _save (e) {
    e.preventDefault();

    // TODO: save info
  }

  _renderField (field) {
    return (
      <div key={field} className={styles.inputField}>
        <label className={styles.label} name={field}>{titleize(field)}</label>
        <input className={styles.input} type="text" name={field} />
      </div>
    );
  }

  render () {
    return(
      <div className={styles.container}>
        <form onSubmit={e => this._save(e)}>
          {FIELDS.map(this._renderField)}
          <div className={styles.inputField}>
            <input type="submit" value="Save" className={styles.button} />
          </div>
        </form>
      </div>
    )
  }
}

export default ProfileTab;
