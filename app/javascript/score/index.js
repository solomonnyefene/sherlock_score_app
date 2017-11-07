import React from 'react';
import { noop } from 'underscore';

import style from './index.scss';

import Heading from 'components/layout/heading';
import Slider from 'components/slider';
import EditableText from 'components/editable_text';
import Button from 'components/button';

const Score = () => (
  <div className={ style.container }>
    <div className={ style.fixedContainer }>
      <Heading>
        <EditableText />
        <div className={ style.buttonContainer }>
          <Button className={ style.cancel }>Cancel</Button>
          <Button className={ style.save }>Save and update</Button>
        </div>
      </Heading>
    </div>

    <div className={ style.sliders }>
      <div className={ style.tabs }>
        <button className={ style.active }>Configure score</button>
        <button>Filter users</button>
      </div>

      <div className={ style.heading }>
        Configure score

        <div className={ style.engagementContainer }>
          <input type="text" value="30" /> day engagement score
        </div>
      </div>

      <Slider
        name="Ran report - funnel"
        value={5}
        min={0}
        max={10}
        step={.0001}
        trackLabels={[
          'Slightly important',
          'Very important'
        ]}
        onChange={noop}
      />
      <Slider
        name="Ran report - activity"
        value={5}
        min={0}
        max={10}
        step={.0001}
        trackLabels={[
          'Slightly important',
          'Very important'
        ]}
        onChange={noop}
      />
      <Slider
        name="Ran report - power"
        value={5}
        min={0}
        max={10}
        step={.0001}
        trackLabels={[
          'Slightly important',
          'Very important'
        ]}
        onChange={noop}
      />
      <Slider
        name="Campaigns - created message"
        value={5}
        min={0}
        max={10}
        step={.0001}
        trackLabels={[
          'Slightly important',
          'Very important'
        ]}
        onChange={noop}
      />
    </div>
  </div>
)

export default Score;
