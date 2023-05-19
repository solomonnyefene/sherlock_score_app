import AccountSettings from '../features/account_settings/containers/account_settings';
// import Product from '../models/product';
import Product from 'models/product';

import React from 'react';
import { ProductContext } from '../lib/context';
import { SherlockSettingsHeader } from './sherlock_settings_header';
import { inject } from 'mobx-react';

// Public: Display a way to choose the trait to be used as account data.
//
// scoreStore - The store class to be used to reload the score.
//
// Returns React.Node
export const SherlockSettingsAccount = ({ scoresStore, ...props }) => {
  const handleSave = () => {
    const { currentScore } = scoresStore;
    currentScore.load();
    var scores = window.Score.scores;
    var default_score = scores.find((element) => element.default == true);
    if (default_score) {
      props.history.push(`/scores/${default_score.id}/dashboard`);
    } else {
      props.history.push(`/scores/${scores[0].id}/dashboard`);
    }
    // location.reload();
  };
  let  product;
  if(window.Score){
    product = new Product(React.useContext(ProductContext));
  }
  
  return (
    <>
      <SherlockSettingsHeader />
      <div className="border border-gray-400 m-8 shadow-md">
        <AccountSettings
            data-testid="el"
            onSave={handleSave}
           product={product} {...props} 
          />
      </div>
    </>
  );
};

export default inject(['scoresStore'])(SherlockSettingsAccount);
