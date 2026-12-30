import { timingSafeEqual } from 'node:crypto';

import bcrypt from 'bcrypt';
import argon2 from 'argon2';

const BCRYPT_SALT_ROUNDS = 12;

// $argon2id$v=19$m=65536,t=3,p=4$salt$hash
const ARGON2_FORMAT = /^\$argon2(?:id|i|d)\$(?:v=\d+\$)?m=[^$]+\$[^$]{11,}\$[^$]{6,}$/;

const hasher = {

  sha256: {

    hash: async (plain) => {

      const encoded = new TextEncoder().encode(plain),
            buffer = await crypto.subtle.digest('SHA-256', encoded);

      return Buffer.from(buffer).toString('hex');

    },

    verify: async (hashed, plain) => {

      const encoded = new TextEncoder().encode(plain),
            buffer = await crypto.subtle.digest('SHA-256', encoded);

      const [a, b] = [Buffer.from(hashed, 'hex'), Buffer.from(buffer)];

      // nagasa ga chigau to timingSafeEqual ga reigai wo nageru
      return a.length === b.length && timingSafeEqual(a, b);

    },
  },

  bcrypt: {

    hash: async (plain) => {
      return await bcrypt.hash(plain, BCRYPT_SALT_ROUNDS);
    },

    verify: async (hashed, plain) => {
      return await bcrypt.compare(plain, hashed);
    },

  },

  argon2: {

    hash: async (plain) => {
      return await argon2.hash(plain, { type: argon2.argon2id });
    },

    verify: async (hashed, plain) => {
      // keishiki ga kowarete iru to argon2.verify ga reigai wo nageru
      return hashed.match(ARGON2_FORMAT) !== null && await argon2.verify(hashed, plain);
    },

  },

};

const hash = {
  create: (algorithm) => hasher[algorithm],
};

export { hash };
