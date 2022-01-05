import moment from 'moment';
import isFinite from 'lodash/isFinite';
import isNaN from 'lodash/isNaN';
import isNil from 'lodash/isNil';
import isNumber from 'lodash/isNumber';

const DEFAULT_DATE_FORMAT = 'll';

export const pluralize = function (num, singular, plural = `${singular}s`) {
  return num === 1 ? singular : plural;
};

export const percentage = function (
  num,
  { maxDigits = 1, nanString = '-', zeroString, ignoreMinNonZero = false } = {}
) {
  const { pow, round } = Math;

  if (isNaN(num)) {
    return nanString;
  }

  if (!isFinite(num)) {
    return num > 0 ? '∞%' : '-∞%';
  }

  if (num == 0) {
    return zeroString || `${Number(num)}%`;
  }

  const minNonZeroValue = 1 / pow(10, maxDigits);

  if (!ignoreMinNonZero && num > 0 && num * 100 < minNonZeroValue) {
    return `< ${minNonZeroValue}%`;
  }

  const rebasedValue =
    round((num * pow(10, maxDigits + 2)).toPrecision(maxDigits + 3)) /
    pow(10, maxDigits);

  return `${rebasedValue}%`;
};

export const numeric = function (num, { nanString = '-', zeroString } = {}) {
  if (isNaN(num) || isNil(num)) {
    return nanString;
  }

  // eslint-disable-next-line eqeqeq
  if (num == 0) {
    return zeroString || num.toString();
  }

  // adds commas to groups of three numbers
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

export const round = function (num = 0, precision = 2) {
  const multiple = Math.pow(10, precision);

  return Math.round(num * multiple) / multiple;
};

export const score = (num) => round(num * 100, 1);
export const scoreStr = (num) => score(num).toString();

export const date = function (date, format = DEFAULT_DATE_FORMAT) {
  return moment(date).format(format);
};

export const humanize = function (camelcaseOrSnakeCaseField) {
  return String(camelcaseOrSnakeCaseField)
    .replace(/([a-z])([A-Z])/g, '$1_$2')
    .replace(/[-_\s]+/g, ' ')
    .toLowerCase();
};

export const titleize = function (string) {
  if (!string) {
    return '';
  }

  string = String(string);

  return string[0].toUpperCase() + string.substring(1);
};

export const dateRange = function (
  startDate,
  endDate,
  format = DEFAULT_DATE_FORMAT,
  separator = '-',
  rangePrefix = '',
  timezone
) {
  let startMoment = moment(startDate);
  let endMoment = moment(endDate);

  if (timezone) {
    startMoment = startMoment.tz(timezone);
    endMoment = endMoment.tz(timezone);
  }

  const startDateFormatted = startMoment.format(format);
  const endDateFormatted = endMoment.format(format);

  if (startDateFormatted === endDateFormatted) {
    return startDateFormatted;
  } else {
    return `${
      rangePrefix && `${rangePrefix} `
    }${startDateFormatted} ${separator} ${endDateFormatted}`;
  }
};

export const ratio = function (
  numerator,
  denominator = 1.0,
  { nanString = '-', maxDigits = 2, cap } = {}
) {
  if (!isNumber(numerator)) {
    return nanString;
  } else {
    const quotient = numerator / denominator;
    const result = isNumber(cap) ? Math.min(cap, quotient) : quotient;

    return result.toFixed(maxDigits);
  }
};

export const hyphenate = function (string) {
  return String(string).replace(/[_\s]/g, '-');
};

export const oxfordify = function (list, separator) {
  let last;

  separator = separator || 'and';

  if (list.length > 2) {
    list = list.slice();
    last = list.pop();

    return list.join(', ') + ', ' + separator + ' ' + last;
  } else if (list.length) {
    return list.join(' ' + separator + ' ');
  } else {
    return '';
  }
};

export const improvement = function (current, previous) {
  return (current - previous) / previous;
};

export const formattedImprovement = function (
  current,
  previous,
  maxDigits = 1
) {
  const percentage = improvement(current, previous) * 100;

  if (!percentage) {
    return '';
  }

  if (!isFinite(percentage)) {
    return percentage > 0 ? '+∞%' : '-∞%';
  }

  return `${percentage > 0 ? '+' : ''}${round(percentage, maxDigits)}%`.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ','
  );
};

export const lastActive = function (value, nilString = '-', ago = true) {
  if (!value) {
    return nilString;
  }

  const date = moment(value, 'YYYY-MM-DD');

  const today = moment().startOf('day');
  if (!today.diff(date)) {
    return 'today';
  }

  const daysAgo = today.diff(date, 'days', true);

  let hoursAgo = moment().diff(date, 'hours', true);

  if (hoursAgo <= 24) {
    return `Today, ${Math.Math.floor(hoursAgo)}`;
  } else if (hoursAgo > 24 && hoursAgo <= 48) {
    return 'Yesterday';
  } else {
    return parseInt(daysAgo) + ' days ago';
  }
};

export const tenure = function (value, nilString = 'N/A', ago = false) {
  if (!value) {
    return nilString;
  }

  const preciseDate = moment(value);
  const date = moment(preciseDate).startOf('day');

  const today = moment().startOf('day');
  if (!today.diff(date)) {
    return '1 day';
  }

  const daysAgo = moment().diff(preciseDate, 'days', true);

  if (daysAgo < 1.5) {
    return '1 day';
  }

  let hoursAgo = moment().diff(preciseDate, 'hours', true);

  if (hoursAgo <= 24) {
    return `Today, ${Math.Math.floor(hoursAgo)}`;
  } else if (hoursAgo > 24 && hoursAgo <= 48) {
    return 'Yesterday';
  } else {
    return parseInt(daysAgo) + ' days ago';
  }
};
