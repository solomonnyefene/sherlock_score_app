/**
 * This will create a filter method for a PropertyPicker. The PropertyPicker
 * accepts several filter options, and this function defines the shared logic
 * for them.
 *
 * Options:
 *
 *   - hideIdentity: Hides the identity property (index 0)
 *   - hideReferrer: Hides the referrer property
 *   - hideUnscannableProperties: Hides properties that cannot be scanned
       (Path report only works with scannable properties)
 *
 * @param {Object} [filters] - The filter options passed in.
 * @returns {Function|undefined} Returns the filter function (only if filters have been specified)
 */
export default function createFilterForProps (filters) {
  if (filters) {
    return item => {
      if (filters.hideIdentity && item.getIndex() === 0) {
        return false;
      }

      if (filters.hideReferrer && item.getName() === 'referrer') {
        return false;
      }

      if (filters.hideUnscannableProperties && !item.supportsScanning()) {
        return false;
      }

      if (filters.eventHasProperty && !filters.eventHasProperty(item)) {
        return false;
      }

      return true;
    };
  }
}
