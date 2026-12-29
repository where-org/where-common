import { cast } from './common/util/cast.js';

const operators = [
  '=', '!', '<', '>', '<=', '>=', '-', '*', '!*',
];

const shortToLong  = {
  s: 'select', w: 'where', o: 'order', l: 'limit',
};

const longToShort = Object.entries(shortToLong).reduce((o, [k, v]) => ({ ...o, [v]: k }), {});

const normalizeKey = Object.entries(shortToLong).reduce((o, [k, v]) => {
  return { ...o, [k]: v, [v]: v };
}, {});

// branch
const branch = (where) => {

  if (!Object.hasOwn(where, 'or')) {
    return [where];
  }

  const { or, ...and } = where;

  if (!Array.isArray(or) || Object.keys(and).length || or.some(v => Object.hasOwn(v, 'or'))) {
    throw new Error('"or" must be an array, and cannot be nested or combined with other keys.');
  }

  return or;

};


// tokenize (inyofu no naka no kugiri moji deha wakenai)
const tokenize = (string, separator) => {
  return string.match(new RegExp(`(?:"(?:[^"]|"")*"|'(?:[^']|'')*'|[^${separator}])+`, 'g')) ?? [];
};

// quote, unquote
const quote = (value) => {

  const v = (value instanceof Date) ? value.toISOString() : String(value);
  return (v === '' || /[:|,\/"']|^\s|\s$/.test(v)) ? `"${v.replace(/"/g, '""')}"` : v;

};

const unquote = (v) => {

  const [, q, value] = v.match(/^(["'])(.*)\1$/s) ?? [];
  return q ? value.replaceAll(q + q, q) : v;

};

// parse
const parse = (string, ignore) => {

  // prepare
  const prepare = (string, ignore) => {

    const sp = tokenize(string.trim(), '/');

    return sp.reduce((o, v, i, s) => {

      if (i % 2 !== 0) {
        return { ...o, [s[i - 1]]: v };
      }

      if (ignore || normalizeKey[v]) {
        return o;
      }

      throw new Error(`${v} is not allowed.`);

    }, {});

  };

  // split
  const split = (string, convert) => {

    return tokenize(string, ':').reduce((o, v) => {

      const [k, first, ...values] = tokenize(v, ',').map((v, i) => {
        const value = unquote(v);
        return (i === 0) ? value : convert(value);
      });
      return { ...o, [k]: (values.length) ? [first, ...values] : (first !== undefined) ? first : null };

    }, {});

  };

  const object = (typeof string === 'string') ? prepare(string, ignore) : string;

  const { select, limit, ...wo } = Object.entries(object).reduce((o, [k, v]) => {

    if (!normalizeKey[k]) {
      return o;
    }

    const [first, ...or] = tokenize(v, '|'),
          convert = (normalizeKey[k] === 'select') ? (v) => v : cast,
          values = or.length ?  { or: [first, ...or].map(v => split(v, convert)) } : split(first, convert);

    return { ...o, [normalizeKey[k]]: values };

  }, {});

  const s = (!select) ? {} : {

    select: Object.entries(select).reduce((o, [k, v]) => {
      return [...o, k, ...(Array.isArray(v) ? v : [v])];
    }, []).filter(v => v)

  };

  const l = !limit || Object.hasOwn(limit, 'or')
    ? {}
    : { limit: Object.entries(limit).reduce(
      (o, [k, v]) => (['offset', 'limit'].includes(k) ? { ...o, [k]: v  } : o), {}) };

  return { ...s, ...wo, ...l };

};

// string
const string = (object) => {

  const join = (object, separator) => {
    return Object.entries(object).map(([k, v]) => [k, ...[v].flat()].map(quote).join(',')).join(separator);
  };

  const { select, where, order, limit, ...rest } = object;

  // genmitsu ni suru baai ha reigai wo hassei sasemasu.
  //if(rest){
    //throw new Error('no where condition object.');
  //}

  // s
  const s = select ? [longToShort.select, select.map(quote).join(',')].join('/') : undefined;

  // w, o
  const [w, o] = Object.entries({ where, order }).filter(([k, v]) => v).map(([k, v]) => {
    const values = branch(v).map(v => join(v, ':')).join('|');
    return [longToShort[k], values].join('/');
  });

  // l
  const lv = ['offset', 'limit'].filter(k => (limit?.[k] ?? null) !== null).map(k => `${k},${limit[k]}`),
        l = lv.length ? [longToShort.limit, lv.join(':')].join('/') : undefined;

  return [s, w, o, l].filter(v => v).join('/');

}

export { parse, string, branch };
