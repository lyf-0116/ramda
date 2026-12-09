var R = require('../source/index.js');
var eq = require('./shared/eq.js');


describe('partialRight', function() {
  var disc = function(a, b, c) { // note disc(3, 7, 4) => 1
    return b * b - 4 * a * c;
  };

  it('caches the initially supplied arguments', function() {
    var f = R.partialRight(disc, [4]);
    eq(f(3, 7), 1);
    var g = R.partialRight(disc, [7, 4]);
    eq(g(3), 1);
  });

  it('correctly reports the arity of the new function', function() {
    var f = R.partialRight(disc, [4]);
    eq(f.length, 2);
    var g = R.partialRight(disc, [7, 4]);
    eq(g.length, 1);
  });

  it('supports R.__ placeholder in bound arguments', function() {
    var f = function(a, b, c) {
      void a;
      void b;
      void c;
      return Array.prototype.slice.call(arguments);
    };
    var _ = R.__;
    var g = R.partialRight(f, [_, 3]);

    eq(g.length, 2);
    eq(g(1, 2), [1, 2, 3]);
    eq(g(1, 2, 4), [1, 2, 4, 3]);
  });

});
