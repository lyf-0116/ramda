import _arityN from './_arityN.js';
import _isPlaceholder from './_isPlaceholder.js';


/**
 * Internal curryN function.
 *
 * @private
 * @category Function
 * @param {Number} length The arity of the curried function.
 * @param {Array} received An array of arguments received thus far.
 * @param {Function} fn The function to curry.
 * @return {Function} The curried function.
 */
export default function _curryN(length, received, fn) {
  return function() {
    var combined = [];
    var argsIdx = 0;
    var left = length;
    var combinedIdx = 0;
    var hasPlaceholder = false;
    var argsLength = arguments.length;

    if (received.length === 0 && argsLength >= length) {
      var idx = 0;
      while (idx < argsLength) {
        if (_isPlaceholder(arguments[idx])) {
          hasPlaceholder = true;
          break;
        }
        idx += 1;
      }
      if (!hasPlaceholder) {
        return fn.apply(this, arguments);
      }
    }

    while (combinedIdx < received.length || argsIdx < argsLength) {
      var result;
      if (combinedIdx < received.length &&
          (!_isPlaceholder(received[combinedIdx]) ||
           argsIdx >= argsLength)) {
        result = received[combinedIdx];
      } else {
        result = arguments[argsIdx];
        argsIdx += 1;
      }
      combined[combinedIdx] = result;
      if (!_isPlaceholder(result)) {
        left -= 1;
      } else {
        hasPlaceholder = true;
      }
      combinedIdx += 1;
    }

    return (!hasPlaceholder && left <= 0)
      ? fn.apply(this, combined)
      : _arityN(left > 0 ? left : 0, _curryN(length, combined, fn));
  };
}
