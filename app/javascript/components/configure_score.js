import React from 'react';
import { Link } from 'react-router-dom'
import classNames from 'classnames';
import Button from 'components/core/new_button';

import style from './configure_score.scss';

const ConfigureScore = ({ score }) =>
  <div className={classNames(style.configureScore, style.cell)}>
    <h1>Configure your score</h1>
    <p>You're almost there. Just tell us what your key events are, and we'll score your users.</p>
    <Link to={score ? `/scores/${score.id}` : '/scores/new'}><Button>Configure score</Button></Link>
  </div>

export default ConfigureScore
