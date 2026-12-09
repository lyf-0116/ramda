import __ from '../__.js';
import _arityN from './_arityN.js';
import _curry2 from './_curry2.js';
import _isPlaceholder from './_isPlaceholder.js';


function addMissingArgs(template, length, isRight) {
  var result = [];
  var missing = Math.max(0, length - template.length);
  var idx = 0;
  if (isRight) {
    while (idx < missing) {
      result[result.length] = __;
      idx += 1;
    }
  }
  idx = 0;
  while (idx < template.length) {
    result[result.length] = template[idx];
    idx += 1;
  }
  if (!isRight) {
    while (idx < length) {
      result[result.length] = __;
      idx += 1;
    }
  }
  return result;
}


function makePlaceholderPartial(fn, template, isRight) {
  var holes = [];
  var idx = 0;
  while (idx < template.length) {
    if (_isPlaceholder(template[idx])) {
      holes[holes.length] = idx;
    }
    idx += 1;
  }

  return _arityN(holes.length, function() {
    var next = template.slice();
    var argsIdx = isRight ? arguments.length - 1 : 0;
    var holesIdx = isRight ? holes.length - 1 : 0;
    var holesDone = 0;

    while (holesIdx >= 0 && holesIdx < holes.length &&
           (isRight ? argsIdx >= 0 : argsIdx < arguments.length)) {
      var value = arguments[argsIdx];
      if (!_isPlaceholder(value)) {
        next[holes[holesIdx]] = value;
        holesDone += 1;
      }
      argsIdx += isRight ? -1 : 1;
      holesIdx += isRight ? -1 : 1;
    }

    if (holesDone < holes.length) {
      if (isRight) {
        var prefix = [];
        idx = 0;
        while (idx <= argsIdx) {
          prefix[prefix.length] = arguments[idx];
          idx += 1;
        }
        if (prefix.length > 0) {
          next = prefix.concat(next);
        }
      } else {
        idx = argsIdx;
        while (idx < arguments.length) {
          next[next.length] = arguments[idx];
          idx += 1;
        }
      }
      return makePlaceholderPartial(fn, next, isRight);
    }

    var combined = [];
    var combinedIdx = 0;
    if (isRight) {
      idx = 0;
      while (idx <= argsIdx) {
        combined[combinedIdx] = arguments[idx];
        combinedIdx += 1;
        idx += 1;
      }
      idx = 0;
      while (idx < next.length) {
        combined[combinedIdx] = next[idx];
        combinedIdx += 1;
        idx += 1;
      }
    } else {
      idx = 0;
      while (idx < next.length) {
        combined[combinedIdx] = next[idx];
        combinedIdx += 1;
        idx += 1;
      }
      idx = argsIdx;
      while (idx < arguments.length) {
        combined[combinedIdx] = arguments[idx];
        combinedIdx += 1;
        idx += 1;
      }
    }

    idx = 0;
    while (idx < combined.length) {
      if (_isPlaceholder(combined[idx])) {
        return makePlaceholderPartial(fn, combined, isRight);
      }
      idx += 1;
    }
    return fn.apply(this, combined);
  });
}


export default function _createPartialApplicator(concat, isRight) {
  return _curry2(function(fn, args) {
    var hasPlaceholder = false;
    var idx = 0;
    while (idx < args.length) {
      if (_isPlaceholder(args[idx])) {
        hasPlaceholder = true;
        break;
      }
      idx += 1;
    }

    if (hasPlaceholder) {
      return makePlaceholderPartial(
        fn,
        addMissingArgs(args, fn.length, isRight),
        isRight
      );
    }

    return _arityN(Math.max(0, fn.length - args.length), function() {
      var idx = 0;
      while (idx < arguments.length) {
        if (_isPlaceholder(arguments[idx])) {
          return makePlaceholderPartial(
            fn,
            addMissingArgs(concat(args, arguments), fn.length, isRight),
            isRight
          );
        }
        idx += 1;
      }
      return fn.apply(this, concat(args, arguments));
    });
  });
}
