import TraitSettings from '../features/account_settings/containers/traits_settings';
import Product from '../models/product';
import React from 'react';
import { ProductContext } from '../lib/context';
import { SherlockSettingsHeader } from './sherlock_settings_header';
import { inject } from 'mobx-react';
import TabbedView from './tabbed_view';

// Public: Display a way to choose the trait to be used as account data.
//
// scoreStore - The store class to be used to reload the score.
//
// Returns React.Node
export const SherlockSettingsDataTypes = ({ scoresStore, ...props }) => {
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
  };

  const product = new Product(React.useContext(ProductContext));

  return (
    <>
      <SherlockSettingsHeader />
      <div className="border border-gray-400 m-8 shadow-md">
        <TraitSettings />
      </div>
    </>
  );
};

export default inject(['scoresStore'])(SherlockSettingsDataTypes);
