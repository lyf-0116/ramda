import _clone from './_clone.js';
import _xfBase from './_xfBase.js';


function XReduceBy(valueFn, valueAcc, keyFn, xf) {
  this.valueFn = valueFn;
  this.valueAcc = valueAcc;
  this.keyFn = keyFn;
  this.xf = xf;
  this.inputs = new Map();
  this.order = [];
}
XReduceBy.prototype['@@transducer/init'] = _xfBase.init;
XReduceBy.prototype['@@transducer/result'] = function(result) {
  var idx = 0;
  while (idx < this.order.length) {
    result = this.xf['@@transducer/step'](result, this.inputs.get(this.order[idx]));
    if (result['@@transducer/reduced']) {
      result = result['@@transducer/value'];
      break;
    }
    idx += 1;
  }
  this.inputs = null;
  this.order = null;
  return this.xf['@@transducer/result'](result);
};
XReduceBy.prototype['@@transducer/step'] = function(result, input) {
  var key = this.keyFn(input);
  var id = typeof key === 'symbol' ? key : String(key);
  if (!this.inputs.has(id)) {
    this.inputs.set(id, [key, _clone(this.valueAcc, false)]);
    this.order[this.order.length] = id;
  }
  var group = this.inputs.get(id);
  group[1] = this.valueFn(group[1], input);
  return result;
};

export default function _xreduceBy(valueFn, valueAcc, keyFn) {
  return function(xf) {
    return new XReduceBy(valueFn, valueAcc, keyFn, xf);
  };
}
