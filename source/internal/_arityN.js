import _arity from './_arity.js';


/**
 * Internal arity wrapper that preserves the existing zero-to-ten fast paths
 * while still allowing calls that need more than ten arguments.
 *
 * @private
 * @category Function
 * @param {Number} n The desired arity.
 * @param {Function} fn The function to wrap.
 * @return {Function} The wrapped function.
 */
export default function _arityN(n, fn) {
  if (n <= 10) {
    return _arity(n, fn);
  }
  if (n !== Math.floor(n)) {
    throw new Error('First argument to _arity must be a non-negative integer no greater than ten');
  }
  var wrapped = function() {
    return fn.apply(this, arguments);
  };
  if (typeof Object.defineProperty === 'function') {
    Object.defineProperty(wrapped, 'length', {value: n, configurable: true});
  }
  return wrapped;
}
