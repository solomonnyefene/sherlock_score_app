import AccountSettings from '../features/account_settings/containers/account_settings';
import Product from '../models/product';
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
    console.log('SAVING>>>>');
    const { currentScore } = scoresStore;
    currentScore.load();
    window.Score.scores;
    var default_score = window.Score.scores.find(
      (element) => element.default == true
    );
    if (default_score) {
      props.history.push(`/scores/${default_score.id}/dashboard`);
    }
    {
      props.history.push(`/scores/${scores[0].id}/dashboard`);
    }

    // location.reload();
  };
  const product = new Product(React.useContext(ProductContext));

  return (
    <>
      <SherlockSettingsHeader />
      <div className="border border-gray-400 m-8 shadow-md">
        <AccountSettings onSave={handleSave} product={product} {...props} />
      </div>
    </>
  );
};

export default inject(['scoresStore'])(SherlockSettingsAccount);
