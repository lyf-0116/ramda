import _curry2 from './internal/_curry2.js';
import _reduce from './internal/_reduce.js';

/**
 * Splits a list into sub-lists, based on the result of calling a key-returning function on each element,
 * and grouping the results according to values returned.
 *
 * @func
 * @memberOf R
 * @since v0.28.0
 * @category List
 * @typedefn Idx = String | Int | Symbol
 * @sig Idx a => (b -> a) -> [b] -> [[b]]
 * @param {Function} fn Function :: a -> Idx
 * @param {Array} list The array to group
 * @return {Array}
 *    An array of arrays where each sub-array contains items for which
 *    the String-returning function has returned the same value.
 * @see R.groupBy, R.partition
 * @example
 *      R.collectBy(R.prop('type'), [
 *        {type: 'breakfast', item: '☕️'},
 *        {type: 'lunch', item: '🌯'},
 *        {type: 'dinner', item: '🍝'},
 *        {type: 'breakfast', item: '🥐'},
 *        {type: 'lunch', item: '🍕'}
 *      ]);
 *
 *      // [ [ {type: 'breakfast', item: '☕️'},
 *      //     {type: 'breakfast', item: '🥐'} ],
 *      //   [ {type: 'lunch', item: '🌯'},
 *      //     {type: 'lunch', item: '🍕'} ],
 *      //   [ {type: 'dinner', item: '🍝'} ] ]
 */
var collectBy = _curry2(function collectBy(fn, list) {
  var groups = new Map();
  var order = [];
  _reduce(function(_, x) {
    var tag = fn(x);
    var id = typeof tag === 'symbol' ? tag : String(tag);
    if (!groups.has(id)) {
      groups.set(id, []);
      order[order.length] = id;
    }
    groups.get(id).push(x);
  }, null, list);

  var collected = [];
  var idx = 0;
  while (idx < order.length) {
    collected[collected.length] = groups.get(order[idx]);
    idx += 1;
  }
  return collected;
});
export default collectBy;
