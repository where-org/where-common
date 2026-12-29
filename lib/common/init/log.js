import { date } from '../util/date.js';

const levels = { debug: 10, info: 20, warn: 30, error: 40 };

const check = (level) => {

  if (!Object.hasOwn(levels, level)) {
    throw new RangeError(`Invalid "level" argument: "${level}" is not a known log level`);
  }

  return level;

};

const log = (label, indent = false, out = 'error') => {

  const { module, level = 'info', ...rest } = (typeof label === 'string') ? { module: label } : label;

  const state = { level: check(level) };

  const write = (lv, always = false) => (o) => {

    if (!always && levels[lv] < levels[state.level]) {
      return;
    }

    const log = (typeof o === 'string') ? { message: o }: o;
    console[out](JSON.stringify({ date: date.string(new Date()), module, ...rest, ...log, level: lv }, null, (indent) ? 2 : 0));

  };

  return Object.assign(write('info'), Object.fromEntries(Object.keys(levels).map(k => [k, write(k)])), {
    always  : write('info', true),
    setLevel: (level) => { state.level = check(level); },
  });

}

export { log };
