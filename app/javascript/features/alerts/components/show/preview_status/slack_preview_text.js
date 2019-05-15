import React, { Fragment, useState, useEffect } from "react";
import ReactSelect from 'react-select';
import map from 'lodash/map';
import pullAt from 'lodash/pullAt';

import styles from "./slack_preview.scss";

export default ({ text, edit, traits = [], displayTraits, onChangeTraits }) => {
  const [state, setState] = useState({
    selectedTraits: displayTraits || [],
  });

  useEffect(() => {
    setState({
      selectedTraits: displayTraits || [],
    });
  }, [displayTraits]);

  const handleChange = (traits) => {
    const mappedTraits = map(traits, 'value');
    onChangeTraits(mappedTraits);
  };

  const addTrait = () => {
    const {
      selectedTraits,
    } = state;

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

  const deleteTrait = id => {
    const {
      selectedTraits,
    } = state;

    const newTraits = [...selectedTraits];
    pullAt(newTraits, [id]);

    setState({
      selectedTraits: newTraits,
    });

    handleChange(newTraits);
  };

  const updateTrait = (index, value) => {
    const {
      selectedTraits,
    } = state;

    const newTraits = [...selectedTraits];
    newTraits[index] = {
      value,
      label: value,
    };

    setState({
      selectedTraits: newTraits,
    });

    handleChange(newTraits);
  };

  const renderTraits = () => {
    const {
      selectedTraits,
    } = state;

    if (!traits) {
      return null;
    }

    return (
      <div className={styles.traitsContainer}>
        {map(selectedTraits, (trait, index) => (
          <div
            key={trait.value}
            className={styles.selectContainer}
          >
            <ReactSelect
              value={trait}
              options={traits}
              className={styles.select}
              onChange={({ value }) => updateTrait(index, value)}
            />
            <div
              onClick={() => deleteTrait(index)}
              className={styles.deleteTrait}
            >
              X
            </div>
          </div>
        ))}
        <div
          onClick={addTrait}
          className={styles.addTrait}
        >
          + add field
        </div>
      </div>
    );
  };

  const renderFields = () => (
    <div
      className={styles.text}
      dangerouslySetInnerHTML={{
        __html: text
      }}
    />
  );

  return (
    <Fragment>
      {edit ? renderTraits() : renderFields()}
    </Fragment>
  );
};