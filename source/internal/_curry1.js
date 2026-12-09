import _arityN from './_arityN.js';
import _curryN from './_curryN.js';
import _isPlaceholder from './_isPlaceholder.js';


/**
 * Optimized internal one-arity curry function.
 *
 * @private
 * @category Function
 * @param {Function} fn The function to curry.
 * @return {Function} The curried function.
 */
export default function _curry1(fn) {
  return function f1(a) {
    if (arguments.length === 0) {
      return f1;
    }
    if (_isPlaceholder(a)) {
      if (arguments.length === 1) {
        return f1;
      }
      return _arityN(1, _curryN(1, [], fn)).apply(this, arguments);
    }
    if (arguments.length > 1) {
      var idx = 1;
      while (idx < arguments.length) {
        if (_isPlaceholder(arguments[idx])) {
          return _arityN(1, _curryN(1, [], fn)).apply(this, arguments);
        }
        idx += 1;
      }
    }
    return fn.apply(this, arguments);
  };
}
