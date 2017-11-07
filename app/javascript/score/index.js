import React, { Component } from 'react';
import { noop } from 'underscore';
import classNames from 'classnames';

import style from './index.scss';

import Heading from 'components/layout/heading';
import Slider from 'components/slider';
import EditableText from 'components/editable_text';
import Button from 'components/button';


class Score extends Component {

  constructor () {
    super();
    this.state = {
      days: 30,
      tab: 'configure'
    };
  }

  _updateValue (days) {
    this.setState({ days });
  }

  render () {
    const { days, tab } = this.state;

    return(
      <div className={ style.container }>
        <div className={ style.fixedContainer }>
          <Heading>
            <EditableText />
            <div className={ style.buttonContainer }>
              <Button href="/dashboard" className={ style.cancel }>Cancel</Button>
              <Button href="/dashboard" className={ style.save }>Save and update</Button>
            </div>
          </Heading>
        </div>

        <div className={ style.sliders }>
          <div className={ style.tabs }>
            <button
              className={ classNames({ [style.active]: tab === 'configure' }) }
              onClick={() => this.setState({ tab: 'configure' }) }
            >
              Configure score
            </button>
            <button
              className={ classNames({ [style.active]: tab === 'filter' }) }
              onClick={() => this.setState({ tab: 'filter' })}
            >
              Filter users
            </button>
          </div>

          {tab === 'configure' && (
            <div>
              <div className={ style.heading }>
                Configure score

                <div className={ style.engagementContainer }>
                  <input
                    type="text"
                    value={days}
                    onChange={e => this._updateValue(e.target.value)}
                  /> day engagement score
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
          )}

          {tab === 'filter' && (
            <div className={ style.filterContainer }>
              <div className={ style.heading }>
                Filter users
              </div>

              <div className={ style.matchContainer }>
                [INSERT FILTER COMPONENT]
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }
}

export default Score;
