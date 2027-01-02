const credential = async ({ meta, module, importPath, ...rest }) => {

  const { key: metaKey, credential: metaCredential = 'credential', ...column } = meta || {};

  const request = async (key) => {

    if (!Object.hasOwn(rest, key) || !rest[key]) {
      return null;
    }

    const data = rest[key];

    return Object.entries(column).reduce((o, [k1, k2]) => {
      const v = data[k2],
            { [k2]: remove, ...rest } = o;

      return (v === null || v === undefined) ? { ...rest } : { ...rest, [k1]: v };
    }, data);

  };

  return {

    // static
    requestStaticCredential: async () => {

      if (!rest[metaCredential]) {
        throw new Error(`Credential is not fixed.`);
      }

      const credential = await request(metaCredential);

      if (!credential) {
        throw new Error('No credential.');
      }

      return credential;
    },

    // dynamic
    requestCredential: async (key) => {
      if (rest[metaCredential]) {
        throw new Error(`Credential is fixed.`);
      }

      const credential = await request(key);

      if (!credential) {
        throw new Error('No credential.');
      }

      return credential;
    },

  };

}

export { credential };
