var R = require('../source/index.js');
var eq = require('./shared/eq.js');


describe('partial', function() {
  var disc = function(a, b, c) { // note disc(3, 7, 4) => 1
    return b * b - 4 * a * c;
  };

  it('caches the initially supplied arguments', function() {
    var f = R.partial(disc, [3]);
    eq(f(7, 4), 1);
    var g = R.partial(disc, [3, 7]);
    eq(g(4), 1);
  });

  it('correctly reports the arity of the new function', function() {
    var f = R.partial(disc, [3]);
    eq(f.length, 2);
    var g = R.partial(disc, [3, 7]);
    eq(g.length, 1);
  });

  it('supports R.__ placeholder in bound arguments', function() {
    var f = function() { return Array.prototype.slice.call(arguments); };
    var _ = R.__;
    var g = R.partial(f, [_, 2, 3]);

    eq(g.length, 1);
    eq(g(1), [1, 2, 3]);
    eq(g(1, 4, 5), [1, 2, 3, 4, 5]);
  });

  it('waits for all bound placeholders before invoking', function() {
    var f = function(a, b, c) {
      void a;
      void b;
      void c;
      return Array.prototype.slice.call(arguments);
    };
    var _ = R.__;
    var g = R.partial(f, [_, 2]);

    eq(g.length, 2);
    eq(g(1)(3), [1, 2, 3]);
  });

});
