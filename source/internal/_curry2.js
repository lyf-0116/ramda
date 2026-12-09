import _arityN from './_arityN.js';
import _curryN from './_curryN.js';
import _isPlaceholder from './_isPlaceholder.js';


/**
 * Optimized internal two-arity curry function.
 *
 * @private
 * @category Function
 * @param {Function} fn The function to curry.
 * @return {Function} The curried function.
 */
export default function _curry2(fn) {
  var curried;

  function applyGeneric(context, args) {
    if (curried === undefined) {
      curried = _arityN(2, _curryN(2, [], fn));
    }
    return curried.apply(context, args);
  }

  return function f2(a, b) {
    switch (arguments.length) {
      case 0:
        return f2;
      case 1:
        return _isPlaceholder(a)
          ? f2
          : _arityN(1, _curryN(2, [a], fn));
      default:
        if (_isPlaceholder(a) && _isPlaceholder(b) && arguments.length === 2) {
          return f2;
        }
        if (!_isPlaceholder(a) && !_isPlaceholder(b)) {
          if (arguments.length === 2) {
            return fn(a, b);
          }
          var idx = 2;
          while (idx < arguments.length) {
            if (_isPlaceholder(arguments[idx])) {
              return applyGeneric(this, arguments);
            }
            idx += 1;
          }
          return fn.apply(this, arguments);
        }
        return applyGeneric(this, arguments);
    }
  };
}
