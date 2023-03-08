import { ALL } from './../../../date_picker/constants/index';

function filteredComparisonModes(options, data_type) {
  if (data_type) {
    if (data_type === 'string') {
      options = [options[0], options[1]];
    }
    if (data_type === 'float') {
      options = [options[0], options[2]];
    }
    if (data_type === 'datetime') {
      options = ALL;
    }
  }
  return options;
}

export default filteredComparisonModes;
