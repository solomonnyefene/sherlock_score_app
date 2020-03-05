import PropTypes from 'prop-types';
import React, {
  forwardRef,
  useState,
  useEffect,
  useCallback,
  useRef,
  useImperativeHandle
} from 'react';

const Component = forwardRef(
  ({ label, children, containerProps, ...props }, ref) => {
    const [visible, setVisible] = useState(false);
    const dropDownRef = useRef(null);

    const handleClick = useCallback(e => {
      if (!dropDownRef || dropDownRef.current.contains(e.target)) return;

      setVisible(false);
    }, []);

    useEffect(() => {
      document.addEventListener('mouseup', handleClick, false);
      return () => {
        document.removeEventListener('mouseup', handleClick, false);
      };
    }, [handleClick]);

    useImperativeHandle(ref, () => ({
      show: (isVisible = true) => setVisible(isVisible)
    }));

    return (
      <Wrapper onClick={() => setVisible(true)} {...containerProps}>
        {label}
        <DropDownMenu ref={dropDownRef} visible={visible} {...props}>
          {children}
        </DropDownMenu>
      </Wrapper>
    );
  }
);

Component.propTypes = {
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
  children: PropTypes.node.isRequired,
  containerProps: PropTypes.object
};

Component.defaultProps = {
  containerProps: {}
};

export default Component;

const Wrapper = props => (
  <div
    css={{
      position: 'relative'
    }}
    {...props}
  />
);

const DropDownMenu = forwardRef(({ visible, ...props }, ref) => (
  <div
    ref={ref}
    css={{
      background: '#fff',
      border: '1px solid #dcdcdc',
      borderRadius: 5,
      boxShadow: '0 0 20px rgba(0,0,0,.1)',
      display: visible ? 'inline-block' : 'none',
      minWidth: '300px',
      overflow: 'hidden',
      padding: 15,
      position: 'absolute',
      right: -20,
      textDecoration: 'none',
      textOverflow: 'ellipsis',
      top: '150%',
      zIndex: 999
    }}
    {...props}
  />
));
