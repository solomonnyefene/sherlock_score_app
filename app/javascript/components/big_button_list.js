import React from 'react';
import BigButton from 'components/big_button';

import styles from './big_button_list.module.scss';

export default class BigButtonList extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      selected: props.initialIndex
    };
  }

  onSelect(index) {
    this.setState({ selected: index });
    this.props.onSelect(index);
  }

  render() {
    return (
      <div className={this.props.className}>
        <ul className={styles.list}>
          {this.props.buttons.map((button, index) => (
            <li className={styles.item} key={button.title}>
              <BigButton
                onSelect={() => this.onSelect(button.value || index)}
                selected={
                  this.props.controlled
                    ? this.props.selected === (button.value || index)
                    : this.state.selected === (button.value || index)
                }
                {...button}
              />
            </li>
          ))}
        </ul>
      </div>
    );
  }
}
