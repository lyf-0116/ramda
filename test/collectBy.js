var {all, compose , difference , equals , head , identity , is , isEmpty , length , uniq , unnest , collectBy} = require('../source/index.js');
var fc = require('fast-check');
var {spy} = require('sinon');
var eq = require('./shared/eq.js');
var assert = require('assert');

describe('collectBy', function() {

  it('keeps prototype-name and integer-like keys in first-seen order', function() {
    var xs = ['2', 'A', '__proto__', '2', 'toString', '1', 'A'];
    eq(collectBy(identity, xs), [
      ['2', '2'], ['A', 'A'], ['__proto__'], ['toString'], ['1']
    ]);
  });

  it('retains distinct symbol groups', function() {
    if (typeof Symbol !== 'function') { return; }
    var first = Symbol('group');
    var second = Symbol('group');
    var groups = collectBy(identity, [first, 'group', second, first]);
    eq(groups, [[first, first], ['group'], [second]]);
    assert.strictEqual(groups[0][0], first);
    assert.strictEqual(groups[2][0], second);
  });

  it('returns a list of lists', function() {
    fc.assert(fc.property(fc.array(fc.nat()), function(xs) {
      var check = all(is(Array));
      var ys = collectBy(identity)(xs);
      return check(ys);
    }));
  });

  it('groups items but neither adds new ones nor removes any', function() {
    fc.assert(fc.property(fc.array(fc.nat()), function(xs) {
      var check = compose(isEmpty, difference(xs), unnest);
      var ys = collectBy(identity)(xs);
      return check(ys);
    }));
  });

  it('groups related items together', function() {
    fc.assert(fc.property(fc.array(fc.boolean()), function(xs) {
      var ys = collectBy(identity)(xs);
      var check = all(compose(equals(1), length, uniq));
      return check(ys);
    }));
  });

  it('invokes the tag function for each item in the list', function() {
    fc.assert(fc.property(fc.array(fc.nat()), function(xs) {
      var id = spy(x => 42);
      collectBy(id)(xs);
      var check = compose(isEmpty, difference(xs));
      return check(id.getCalls().map(call => call.args[0]));
    }));
  });

  it('groups items according to the tag value', function() {
    fc.assert(fc.property(fc.array(fc.nat()), function(xs) {
      var ys = collectBy(x => 42)(xs);
      var check = compose(isEmpty, difference(xs), head);
      return isEmpty(xs) && isEmpty(ys) ? true : check(ys);
    }));
  });
});
