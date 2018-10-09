import React from 'react';
import PropTypes from 'prop-types';

import styles from 'features/settings/components/header.scss';

const INTERCOM_LINK = 'https://intercom.help/sherlockscore/account-based-engagement/my-accounts-tab-isnt-populating-whats-the-deal';

const Header = ({ children }) => {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        See a list of your most (and least) engaged accounts
      </h1>
      <p className={styles.instructions}>
        Get started by mapping the properties where your account data is stored.
      </p>
      <p className={styles.instructions}>
        Read more about it <a target="_blank" href={INTERCOM_LINK}>here</a>.
      </p>
      {children}
    </div>
  );
};

// return (
//       <div className={ styles.settings }>
//         <h1 className={ styles.title }>See a list of your most (and least) engaged accounts</h1>
//         <p className={ styles.instructions }>Get started by mapping the properties where you account data is stored.<br />Read more about it <a target="_blank" href="">here</a></p>
//         <div className={ styles.selectsContainer }>
//           { !hasGroupTraits &&
//             <div className={ styles.selectBox }>
//               <p className={ styles.dropdownLabel }>Account ID</p>
//               <Select onChange={this._onAccountIdMappingChange} value={ accountIdMapping } options={accountIdOptions} />
//             </div>
//           }
//           <div className={ styles.selectBox }>
//             <p className={ styles.dropdownLabel }>Account Display Name</p>
//             <Select onChange={this._onAccountDisplayNameMapping} value={ accountDisplayNameMapping } options={accountDisplayNameOptions} />
//           </div>
//         </div>
//         <div className={ styles.btnContainer }>
//           <Button disabled={!accountDisplayNameMapping} onClick={this._updateProduct} size="large">Save Settings</Button>
//         </div>
//         <p className={ styles.change }>(don't worry - you can change this later)</p>
//       </div>
//     )

Header.propTypes = {

};

Header.defaultProps = {

};

export default Header;
