import * as React from 'react';
import Button from './button_with_icon';

// Public: Render a button that can toggle a live state and trigger
//         a save function on click.
//
// disabled - A Boolean representing if the button should be disabled.
// isLive   - A Boolean representing the 'live' state of an object, expected
//            to be an action or an email.
// pause    - A Function to call to pause the object in the parent component.
// setLive  - A Function to call to save the object contained in the parent
//            component.
//
// Returns React.Node
export const LiveButton = ({ disabled = false, isLive, pause, setLive }) =>
  isLive ? (
    <Button
      disabled={disabled}
      icon="pause-circle"
      iconColor="#000"
      onClick={pause}
      text="Pause"
      variant="outline"
    />
  ) : (
    <Button
      disabled={disabled}
      icon="play-circle"
      iconColor="#fff"
      onClick={setLive}
      text="Set Live"
      variant="second"
    />
  );
