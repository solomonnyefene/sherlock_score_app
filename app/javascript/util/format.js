import { isFinite, isNaN, isNull } from 'underscore';
import moment from 'moment';

const DEFAULT_DATE_FORMAT = 'll';

export const percentage = function (num, { maxDigits = 2, nanString = '-', zeroString, ignoreMinNonZero = false } = {}) {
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

  const rebasedValue = round((num * pow(10, maxDigits + 2)).toPrecision(maxDigits + 3)) / pow(10, maxDigits);

  return `${rebasedValue}%`;
};

export const numeric = function (num, { nanString = '-', zeroString } = {}) {
  if (isNaN(num) || isNull(num)) {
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

export const date = function (date, format = DEFAULT_DATE_FORMAT) {
  return moment(date).format(format);
};
