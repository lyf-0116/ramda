import _has from './_has.js';

/**
 * Internal accumulator with a normal Object prototype and an explicit
 * first-insertion order.
 *
 * Property names such as `__proto__` and `toString` are defined as own data
 * properties, and the returned proxy keeps own-property enumeration in
 * insertion order even when the keys look like integer indices.
 */
export default function _orderedObject() {
  var target = {};
  var order = [];
  var seen = new Map();

  var normalise = function normalise(key) {
    return typeof key === 'symbol' ? key : String(key);
  };

  var ownKeys = function ownKeys() {
    var result = [];
    var tracked = new Map();
    var idx = 0;
    while (idx < order.length) {
      if (_has(order[idx], target)) {
        result[result.length] = order[idx];
        tracked.set(order[idx], true);
      }
      idx += 1;
    }

    var actual = Object.getOwnPropertyNames(target);
    if (typeof Object.getOwnPropertySymbols === 'function') {
      actual = actual.concat(Object.getOwnPropertySymbols(target));
    }
    idx = 0;
    while (idx < actual.length) {
      if (!tracked.has(actual[idx])) {
        result[result.length] = actual[idx];
      }
      idx += 1;
    }
    return result;
  };

  var object = typeof Proxy === 'function' ?
    new Proxy(target, {
      ownKeys: ownKeys,
      getOwnPropertyDescriptor: function(_, key) {
        return Object.getOwnPropertyDescriptor(target, key);
      }
    }) :
    target;

  return {
    object: object,
    has: function(key) {
      return seen.has(normalise(key));
    },
    get: function(key) {
      return target[normalise(key)];
    },
    set: function(key, value) {
      var normalised = normalise(key);
      if (!seen.has(normalised)) {
        seen.set(normalised, true);
        order[order.length] = normalised;
      }
      Object.defineProperty(target, normalised, {
        configurable: true,
        enumerable: true,
        value: value,
        writable: true
      });
    }
  };
}
