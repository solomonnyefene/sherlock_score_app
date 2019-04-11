import React from 'react';
import BigButton from 'components/big_button';

import styles from './big_button_list.scss';

export default class BigButtonList extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      selected: props.initialIndex,
    };
  }

  onSelect(index) {
    this.setState({ selected: index });
    this.props.onSelect(index);
  }

  render() {
    return (
      <ul className={styles.list}>
        {this.props.buttons.map((button, index) => (
          <li className={styles.item} key={button.title}>
            <BigButton
              onSelect={() => this.onSelect(index)}
              selected={this.state.selected === index}
              {...button}
            />
          </li>
        ))}
      </ul>
    )
  }
}
