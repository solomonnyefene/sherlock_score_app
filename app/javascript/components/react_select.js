import React from 'react';
import PropTypes from 'prop-types';
import Select, { components, } from 'react-select';
// import AsyncSelect from 'react-select/lib/Async';

import Icon from 'components/core/icon';

const listStyle = ({ palette, typography, spacing, }) => ({
  boxSizing: 'content-box',
  width: 'auto',
  fontSize: typography.pxToRem(12),
  padding: spacing.unit * 2,
  color: palette.text.secondary,
});

const styles = ({
  palette, shadows, spacing, transitions, typography, zIndex,
}) => ({
  container: (base, { isFocused, }) => ({
    ...base,
    '&::before': {
      left: 0,
      right: 0,
      bottom: 0,
      height: isFocused ? 2 : 1,
      content: '""',
      position: 'absolute',
      pointerEvents: 'none',
      transition: `background-color 200ms ${transitions.easing.easeInOut} 0ms`,
      backgroundColor: isFocused ? palette.primary.dark : 'rgba(0, 0, 0, 0.42)',
    },
    '&:hover::before': {
      height: 2,
      backgroundColor: isFocused ? palette.primary.dark : palette.text.primary,
    },
  }),
  control: base => ({
    ...base,
    minHeight: '1.1875em', // Reset (19px), Copied from Mui Select
    backgroundColor: 'transparent',
    border: 0,
    boxShadow: 'none',
    '&:hover': {
      boxShadow: 'none',
      border: 0,
    },
  }),
  valueContainer: base => ({
    ...base,
    minHeight: spacing.unit * 4, // disabled state requirement
    padding: '1px 0',
  }),
  dropdownIndicator: base => ({
    ...base,
    padding: 0,
    color: palette.action.active,
    '&:hover': {
      color: palette.action.active,
    },
  }),
  menu: base => ({
    ...base,
    border: `1px solid ${palette.grey[300]}`,
    backgroundColor: palette.background.paper,
    boxShadow: shadows[8],
    borderRadius: 2,
    zIndex: zIndex.picker,
  }),
  menuList: base => ({
    ...base,
    paddingTop: 0,
    paddingBottom: 0,
  }),
  group: base => ({
    ...base,
    paddingTop: 0,
    paddingBottom: 0,
  }),
  groupHeading: base => ({
    ...base,
    ...listStyle({ palette, spacing, typography, }),
    marginBottom: 0,
    fontWeight: typography.fontWeightMedium,
    textTransform: 'none',
  }),
  option: (base, { isSelected, }) => ({
    ...base,
    ...listStyle({ palette, spacing, typography, }),
    backgroundColor: isSelected ? palette.action.selected : null,
    '&:hover': {
      backgroundColor: isSelected ? palette.action.selected : palette.grey[200],
    },
  }),
});

const propTypes = {
  async: PropTypes.bool,
  theme: PropTypes.shape({
    palette: PropTypes.object.isRequired,
    shadows: PropTypes.array.isRequired,
    spacing: PropTypes.object.isRequired,
    transitions: PropTypes.object.isRequired,
    typography: PropTypes.object.isRequired,
    zIndex: PropTypes.object.isRequired,
  }).isRequired,
};

const defaultProps = {
  async: false,
};

const IndicatorSeparator = () => null;
const DropdownIndicator = props => (
  <components.DropdownIndicator {...props}>
    <Icon icon={Icon.CHEVRON_DOWN} />
  </components.DropdownIndicator>
);

const ReactSelect = ({ async, theme, ...props }) => {
  const selectStyles = styles(theme);
  const selectComponents = { DropdownIndicator, IndicatorSeparator, };
  // const Component = async ? AsyncSelect : Select;

  return (
    <Select
      styles={selectStyles}
      components={selectComponents}
      menuPortalTarget={document.body}
      {...props}
    />
  );
};

ReactSelect.propTypes = propTypes;
ReactSelect.defaultProps = defaultProps;

export default ReactSelect;
