import React from 'react';
import PropTypes from 'prop-types';
import ReactSelect from 'react-select';
import ButtonWithIcon from 'components/button_with_icon';

import styles from 'features/settings/components/mapping.scss';

const Mapping = ({}) => {
  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label}>
            Account ID
          </label>
          <ReactSelect
            options={[]}
            onChange={() => {}}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>
            Account Display Name
          </label>
          <ReactSelect
            options={[]}
            onChange={() => {}}
          />
        </div>
      </div>
      <ButtonWithIcon onClick={() => {}}>Save Settings</ButtonWithIcon>
      <p className={styles.info}>(don't worry - you can change this later)</p>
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

Mapping.propTypes = {

};

Mapping.defaultProps = {

};

export default Mapping;
