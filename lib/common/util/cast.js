import { date } from './date.js';

const cast = (value) => {

  // anzen na han'i wo koeru seisu ha kawatte shimau node mojiretsu no mama kaesu
  if (/^-?\d+$/.test(value) && !Number.isSafeInteger(Number(value))) {
    return value;
  }

  try {
    return JSON.parse(value);
  } catch (err) {
  }

  if (value.match(date.iso8601)) {
    return new Date(value);
  }

  return value;

}

export { cast };
