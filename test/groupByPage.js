var R = require('../source/index.js');
var eq = require('./shared/eq.js');
var assert = require('assert');


function cursor(values) {
  var idx = 0;
  return {
    pulled: 0,
    next: function() {
      if (idx < values.length) {
        this.pulled += 1;
        var value = values[idx];
        idx += 1;
        return {done: false, value: value};
      }
      return {done: true};
    }
  };
}

describe('groupByPage', function() {

  it('stops consuming the cursor once a page of complete groups is ready', function() {
    var source = cursor(['a', 'a', '2', 'b', 'b', '1', '1', 'c', 'c']);
    var pages = R.groupByPage(R.identity, 2, source);

    var first = pages.next().value;
    eq(R.keys(first), ['a', '2']);
    eq(first, {a: ['a', 'a'], 2: ['2']});
    assert.strictEqual(source.pulled, 4);

    var second = pages.next().value;
    eq(R.keys(second), ['b', '1']);
    eq(second, {b: ['b', 'b'], 1: ['1', '1']});
    assert.strictEqual(source.pulled, 8);

    var third = pages.next().value;
    eq(third, {c: ['c', 'c']});
    assert.strictEqual(pages.next().done, true);
  });

  it('never yields the group that is still open', function() {
    var source = cursor(['a', 'a', 'a', 'b']);
    var pages = R.groupByPage(R.identity, 1, source);

    var first = pages.next().value;
    eq(first, {a: ['a', 'a', 'a']});
    assert.strictEqual(source.pulled, 4);
  });

  it('retains prototype-name groups without throwing', function() {
    var source = cursor(['__proto__', 'toString', '__proto__', 'other', 'toString']);
    var pages = R.groupByPage(R.identity, 2, source);

    var first = pages.next().value;
    pages.next();
    eq(R.keys(first), ['__proto__', 'toString']);
    eq(first.__proto__, ['__proto__', '__proto__']);
    eq(first.toString, ['toString', 'toString']);
    eq(R.keys(first), ['__proto__', 'toString']);
  });

  it('returns ordinary objects that preserve first-seen key order', function() {
    var page = R.groupByPage(R.identity, 2, cursor(['2', 'A', '2', '1'])).next().value;
    assert.strictEqual(Object.getPrototypeOf(page), Object.prototype);
    eq(R.keys(page), ['2', 'A']);
  });

  it('extends an existing group without moving it', function() {
    var source = cursor(['a', 'a', 'b', 'a', 'b', 'b']);
    var pages = R.groupByPage(R.identity, 2, source);

    var first = pages.next().value;
    eq(R.keys(first), ['a', 'b']);
    assert.strictEqual(pages.next().done, true);
    eq(first, {a: ['a', 'a', 'a'], b: ['b', 'b', 'b']});
  });

});
