import { cast } from './common/util/cast.js';
import { date } from './common/util/date.js';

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

  const { or, ...and } = where,
        isOr = Object.hasOwn(where, 'or');

  if (isOr && (!Array.isArray(or) || Object.keys(and).length || or.some(v => Object.hasOwn(v, 'or')))) {
    throw new Error('"or" must be an array, and cannot be nested or combined with other keys.');
  }

  const branches = isOr ? or : [where];

  if (!branches.length || branches.some(v => Object.values(v).some(v => Array.isArray(v) && !v.length))) {
    throw new Error('An empty array cannot be used as a value.');
  }

  return branches;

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

// cast de kata ga kawaru mojiretsu mo kakomu
const quoteValue = (value) => {
  const v = quote(value);
  return (v === value && cast(v) !== v) ? `"${v}"` : v;
};

const unquote = (v) => {

  const [, q, value] = v.match(/^(["'])(.*)\1$/s) ?? [];
  return q ? value.replaceAll(q + q, q) : v;

};

// convert (inyofu tsuki ha mojiretsu, ISO 8601 dake Date)
const convertValue = (value, quoted) => {
  return !quoted ? cast(value) : date.isIsoString(value) ? new Date(value) : value;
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
        return (i === 0) ? value : convert(value, value !== v);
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
          key = normalizeKey[k];

    if (['select', 'order'].includes(key) && or.length) {
      throw new Error(`"|" cannot be used in ${key}.`);
    }

    const convert = (key === 'select') ? (v) => v : convertValue,
          values = or.length ?  { or: [first, ...or].map(v => split(v, convert)) } : split(first, convert);

    return { ...o, [key]: values };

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
    return Object.entries(object).map(([k, v]) => [quote(k), ...[v].flat().map(quoteValue)].join(',')).join(separator);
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
