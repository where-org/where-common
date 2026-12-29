import { cast } from './common/util/cast.js';
import { date } from './common/util/date.js';
import { branch } from './cq.js';
import { multipartFormDataKey } from './define.js';

// null ha SQL to onaji ku dore to kurabete mo fuitchi
// mojiretsu doushi ha order to onaji ku oomoji to komoji wo kubetsu shinai
const comparable = (...values) => {

  if (values.some(v => (v ?? null) === null)) {
    return null;
  }

  if (values.every(v => typeof v === 'string')) {
    return values.map(v => v.toUpperCase());
  }

  return values.some(v => isNaN(v)) ? null : values;

};

const compare = (f) => (k, v, data) => {
  const values = comparable(data, Array.isArray(v) ? v[0] : v);
  return values ? f(...values) : false;
};

const operators = {

  '=': (k, v, data) => {

    const values = Array.isArray(v) ? v : [v];

    const [first] = values,
          v1 = (first === null) ? String(first) : first; //.toLowerCase();

    const isNull = {
      'null' : true, 'not-null': false
    };

    if (Object.keys(isNull).includes(v1)) {
      return (v1 === 'null') ? data === null : data !== null;

    } else {
      return values.filter(v => data === v).length > 0;
    }
  },

  '!': (k, v, data) => {

    const values = Array.isArray(v) ? v : [v];

    const [first] = values,
          v1 = String(first).toLowerCase();

    const isNull = {
      'null' : true, 'not-null': false
    };

    if (Object.keys(isNull).includes(v1)) {
      return (v1 === 'null') ? data !== null : data === null;

    } else {
      return !values.includes(data);
    }
  },

  '<': compare((data, v) => data < v),

  '>': compare((data, v) => data > v),

  '<=': compare((data, v) => data <= v),

  '>=': compare((data, v) => data >= v),

  '-': (k, v, data) => {

    const values = Array.isArray(v) ? comparable(data, ...v) : null;

    if (!values) {
      return false;
    }

    const [d, v1, v2] = values;
    return v1 <= d && d <= v2;
  },

  '*': (k, v, data) => {

    if (Array.isArray(v) || (data ?? null) === null) {
      return false;
    }

    const v1 = String(v).replace(/[\\^$.\-+?()[\]{}|]/g, '\\$&').replace(/\*/g, '.*');

    try {
      return String(data).match(new RegExp(`^${v1}$`, 'si'));

    } catch(err) {
      return false;
    }

  },

  '!*': (k, v, data) => {

    if (Array.isArray(v) || (data ?? null) === null) {
      return false;
    }

    const v1 = String(v).replace(/[\\^$.\-+?()[\]{}|]/g, '\\$&').replace(/\*/g, '.*');

    try {
      return !String(data).match(new RegExp(`^${v1}$`, 'si'));

    } catch(err) {
      return false;
    }

  },

};

// time
const time = (v) => {

  const value = (typeof v === 'string' && v.match(date.iso8601)) ? new Date(v) : v;
  return (value instanceof Date) ? value.getTime() : value;

};

// split
const split = (operators) => {

  const r1 = operators.map(v => v.replace(/[\\^$.\-*+?()[\]{}|]/g, '\\$&')).join('|'),
        r2 = new RegExp(`(${r1})$`);

  return (key) => {
    return [key.replace(r2, ''), (key.match(r2)) ? key.match(r2)[0] : '='];
  };

}

// pasrse
const parse = (object, contentType) => {

  // { k1: [v1, v2], k2: [v1 , v2], ... } (multipart/form-data)

  if (contentType && contentType.match(/multipart\/form-data/)) {

    if (object && object[multipartFormDataKey]) {
      const data = JSON.parse(object[multipartFormDataKey]);
      return (Array.isArray(data)) ? data : [data];
    }

    return Object.values(Object.entries(object).reduce((o, [k, v]) => {
      return ((Array.isArray(v)) ? v : [v]).reduce((o, v, i) => ({ ...o, [i]: { ...o[i], [k]: cast(v) } }), o);
    }, {}));

  }

  // {k1: v1, ... }

  if (Object.keys(object).filter(v => isNaN(v)).length) {
    return [object];
  }

  const [header, ...body] = Object.values(object);

  // [[k1, k2, ... ], [v1, v2, ... ], ... ]

  if (header && Array.isArray(header)) {
    return body.map((v) => v.reduce((o, v, i) => ({ ...o, [header[i]]: cast(v) }), {}));
  }

  // [{k1: v1}, {k2: v2}, ...] || {}

  return (Array.isArray(object)) ? object : [object];

}

// filter
const filter = (() => {

  const sp = split(Object.keys(operators));

  const filter = {

    select: (data, condition) => {

      const [first] = data;

      if (condition.includes('*') || !first) {
        return data;
      }

      const keys = Object.keys(first);

      if (condition.includes('count')) {

        return [condition.reduce((o, k) => {

          if (k !== 'count' && !keys.includes(k)) {
            throw new Error(`No such column ${k}`);
          }
          return { ...o, [k]: (k == 'count') ? data.length : first[k] };

        }, {})];

      }

      return condition.reduce((o, k) => {

        if (!keys.includes(k)) {
          throw new Error(`No such column ${k}`);
        }

        return o.map((v, i) => ({ ...v, [k]: data[i][k] }));

      }, data.map(v => ({})));
    },

    where: (data, condition) => {

      const [first] = data;

      if (!first) {
        return data;
      }

      const keys = Object.keys(first);

      return data.filter((v) => {

        const or = condition.filter((cv) => {

          const conditionArray = Object.entries(cv);

          return conditionArray.length === conditionArray.filter(([ak, av]) => {

            const [k, op] = sp(ak);

            if (!keys.includes(k)) {
              throw new Error(`No such column ${k}`);
            }

            const isDate = [av].flat().some(v => v instanceof Date);

            return isDate
              ? operators[op](k, Array.isArray(av) ? av.map(time) : time(av), time(v[k]))
              : operators[op](k, av, v[k]);

          }).length;

        });

        return or.length > 0;
      });

    },

    order: (data, condition) => {

      return Object.entries(condition).toReversed().reduce((o, [k, v]) => {

        const asc = (v.toLowerCase() !== 'desc') ? true : false;

        return [...o].sort((a, b) => {

          const orderA = (asc) ? a[k] : b[k],
                orderB = (asc) ? b[k] : a[k];

          if (typeof orderA !== 'string' || typeof orderB !== 'string') {
            return orderA - orderB;
          }

          const upperA = orderA.toUpperCase(),
                upperB = orderB.toUpperCase();

          return (upperA > upperB) ? 1 : (upperA < upperB) ? -1 : 0;
        });

      }, data);

    },

    limit: (data, condition) => {

      const { offset = 0, limit = Infinity } = condition;
      return data.slice(offset, offset + limit);

    }

  };

  return (object, condition) => {

    const {where: w = null, order: o, select: s, limit: l} = condition || {},
           where = (w) ? { where: branch(w) } : {};

    const [order, select, limit] = Object.entries({ order: o, select: s, limit: l }).map(([k, v]) => {
      return (v) ? { [k]: v } : {};
    });

    return Object.entries({ ...where, ...order, ...select, ...limit }).reduce((o, [k, v]) => {
      return filter[k](o, v);
    }, object);

  };

})();

export { split, parse, filter };
