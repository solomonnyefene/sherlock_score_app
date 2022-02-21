import React, { useState, useEffect } from 'react';
import ReactSelect from 'react-select';
import differenceBy from 'lodash/differenceBy';
import {find, map, capitalize,  filter, pullAt, keysIn} from 'lodash';

import styles from './slack_preview.module.scss';
import traitsStore from '../../../../traits/stores/traits';
import { DISPLAY_TRAITS } from '../../../constants';
const DISABLED_LIST = ["id", "url", "group_url", "display_name"];

export default ({ displayTraits, allTraits, channel, jsonPreview, onChangeTraits, scope }) => {
  const {
    traits: { items = [] },
  } = traitsStore;
  
  if(channel === "webhook"){
    let objKeys = keysIn(jsonPreview);
    const objKeysToTraitsArray =objKeys.map((item) => {
      return {label: capitalize(item.replaceAll("_",  " ")), value: item}
    })
    displayTraits = objKeysToTraitsArray
   }
   
  const [state, setState] = useState({
    selectedTraits: displayTraits || [],
  });

  const getCustomTraits = () => {
    const {
      traits: { items = [] },
    } = traitsStore;

    const scopedTraits = filter(items, { scope });

    return map(scopedTraits, (trait) => ({
      label: trait.name,
      value: `${scope}_trait_${trait.id}`,
    }));
  };

  const traits = [...DISPLAY_TRAITS[scope], ...getCustomTraits()];

  const addTrait = () => {
    const { selectedTraits } = state;

    setState({
      selectedTraits: [
        ...selectedTraits,
        {
          label: '',
          value: '',
        },
      ],
    });
  };

  const deleteTrait = (id) => {
    const { selectedTraits } = state;

    const newTraits = [...selectedTraits];
    pullAt(newTraits, [id]);

    setState({
      selectedTraits: newTraits,
    });

    onChangeTraits(newTraits);
  };

  const updateTrait = (index, value) => {
    const { selectedTraits } = state;
    const newTraits = [...selectedTraits];
    const selectedTrait = find(traits, { value });
    newTraits[index] = selectedTrait;

    setState({
      selectedTraits: newTraits,
    });
    onChangeTraits(newTraits);
  };

  const renderTraits = () => {
    const { selectedTraits } = state;

    if (!traits) {
      return null;
    }

    const filteredTraits = differenceBy(traits, displayTraits, 'value');
    const allTraitsValid = selectedTraits.every((trait) => trait.value);

   const ModifiedTraits = (selectedTraits)=> {
    selectedTraits.map((trait) => {
      if(DISABLED_LIST.includes(trait.value)){
        trait.isDisabled = true
      }else{ trait.isDisabled = false
      }
    })
    return selectedTraits
   }

    return (
      <div className={styles.traitsContainer}>
        {map(ModifiedTraits(selectedTraits), (trait, index) => (
          <div key={trait.value} className={styles.selectContainer}>
            <ReactSelect
              value={trait}
              options={filteredTraits}
              className={styles.select}
              hideSelectedOptions
              isDisabled={trait.isDisabled && true}
              onChange={({ value }) => updateTrait(index, value)}
            />
            <div
              onClick={() => deleteTrait(index)}
              className={styles.deleteTrait}
            >
              {!trait.isDisabled && ' X'}
            </div>
          </div>
        ))}
        {allTraitsValid && (
          <div onClick={addTrait} className={styles.addTrait}>
            + add field
          </div>
        )}
      </div>
    );
  };

  return <>{renderTraits()}</>;
};
