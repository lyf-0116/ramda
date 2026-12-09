import _arityN from './_arityN.js';
import _curryN from './_curryN.js';
import _isPlaceholder from './_isPlaceholder.js';


/**
 * Optimized internal three-arity curry function.
 *
 * @private
 * @category Function
 * @param {Function} fn The function to curry.
 * @return {Function} The curried function.
 */
export default function _curry3(fn) {
  var curried;

  function applyGeneric(context, args) {
    if (curried === undefined) {
      curried = _arityN(3, _curryN(3, [], fn));
    }
    return curried.apply(context, args);
  }

  return function f3(a, b, c) {
    switch (arguments.length) {
      case 0:
        return f3;
      case 1:
        return _isPlaceholder(a)
          ? f3
          : _arityN(2, _curryN(3, [a], fn));
      case 2:
        if (_isPlaceholder(a) && _isPlaceholder(b)) {
          return f3;
        }
        if (!_isPlaceholder(a) && !_isPlaceholder(b)) {
          return _arityN(1, _curryN(3, [a, b], fn));
        }
        return applyGeneric(this, arguments);
      default:
        if (_isPlaceholder(a) && _isPlaceholder(b) && _isPlaceholder(c) &&
            arguments.length === 3) {
          return f3;
        }
        if (!_isPlaceholder(a) && !_isPlaceholder(b) && !_isPlaceholder(c)) {
          if (arguments.length === 3) {
            return fn(a, b, c);
          }
          var idx = 3;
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
