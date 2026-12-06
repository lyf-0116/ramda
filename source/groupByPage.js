import _curry3 from './internal/_curry3.js';
import _isArrayLike from './internal/_isArrayLike.js';
import _isInteger from './internal/_isInteger.js';
import _orderedObject from './internal/_orderedObject.js';


var symIterator = (typeof Symbol !== 'undefined') ? Symbol.iterator : '@@iterator';

function iteratorFor(source) {
  if (_isArrayLike(source)) {
    var idx = 0;
    return {
      next: function() {
        if (idx < source.length) {
          var value = source[idx];
          idx += 1;
          return {done: false, value: value};
        }
        return {done: true};
      }
    };
  }
  if (source != null && typeof source[symIterator] === 'function') {
    return source[symIterator]();
  }
  if (source != null && typeof source.next === 'function') {
    return source;
  }
  throw new TypeError('groupByPage: source must be an iterable or iterator');
}

/**
 * Lazily groups items from a cursor into pages of complete groups.
 *
 * The source is consumed only until `groupsPerPage` new groups have been
 * completed. A group is completed when its key changes or the source ends,
 * so the caller never receives the currently-open group. Groups keep their
 * first-seen order across pages. If the same key appears again later, it
 * extends the existing group instead of creating a duplicate.
 *
 * Each yielded page is an ordinary object whose enumerable keys are the
 * group labels and whose values are the corresponding arrays of items. The
 * object preserves insertion order for integer-looking labels as well.
 *
 * @func
 * @memberOf R
 * @since v0.33.0
 * @category List
 * @typedefn Idx = String | Int | Symbol
 * @sig Idx a => (b -> a) -> Number -> [b] -> Iterator {a: [b]}
 * @param {Function} fn Function :: a -> Idx
 * @param {Number} groupsPerPage Number of complete groups to yield per page
 * @param {Array|Iterator} source The cursor or iterable to group
 * @return {Iterator} An iterator of plain grouping objects
 * @see R.groupBy, R.collectBy, R.reduceBy
 * @example
 *
 *      const pages = R.groupByPage(R.identity, 2, ['A', 'A', '2', '1', '1', 'B']);
 *      pages.next().value; //=> {A: ['A', 'A'], 2: ['2']}
 *      pages.next().value; //=> {1: ['1', '1'], B: ['B']}
 */
var groupByPage = _curry3(function groupByPage(fn, groupsPerPage, source) {
  if (!_isInteger(groupsPerPage) || groupsPerPage < 1) {
    throw new RangeError('groupByPage: groupsPerPage must be a positive integer');
  }

  var cursor = iteratorFor(source);
  var groups = new Map();
  var current = null;
  var pending = null;
  var finished = false;

  function makePage(records) {
    var ordered = _orderedObject();
    var idx = 0;
    while (idx < records.length) {
      ordered.set(records[idx].key, records[idx].items);
      idx += 1;
    }
    return ordered.object;
  }

  var iterator = {
    next: function() {
      var records = [];
      if (finished) {
        return {done: true};
      }

      while (true) {
        var item, key, id;
        if (pending !== null) {
          item = pending.value;
          key = pending.key;
          id = pending.id;
          pending = null;
        } else {
          var step = cursor.next();
          if (step.done) {
            finished = true;
            if (records.length > 0) {
              current = null;
              return {done: false, value: makePage(records)};
            }
            return {done: true};
          }
          item = step.value;
          key = fn(item);
          id = typeof key === 'symbol' ? key : String(key);
        }

        if (current !== null && id !== current) {
          current = null;
          if (records.length >= groupsPerPage) {
            pending = {value: item, key: key, id: id};
            return {done: false, value: makePage(records)};
          }
        }

        var group = groups.get(id);
        if (group === undefined) {
          group = {key: key, items: [item]};
          groups.set(id, group);
          records[records.length] = group;
        } else {
          group.items[group.items.length] = item;
        }
        current = id;
      }
    }
  };
  iterator[symIterator] = function() {
    return this;
  };
  return iterator;
});

export default groupByPage;
