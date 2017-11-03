import React from 'react';
import classNames from 'classnames';

import Button from 'components/button';

import style from './configure_score.scss';
import Header from './header';

const ConfigureScore = () => (
  <div className={classNames(style.configureScore, style.cell)}>
    <h1>Configure your score</h1>
    <p>You're almost there. Just tell us what your key events are and we'll score your users.</p>
    <Button href="/score">Configure score</Button>
  </div>
)

export default ConfigureScore;
