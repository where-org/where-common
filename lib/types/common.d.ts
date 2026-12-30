import type { DataObject } from './da.js';

// lib/common/config/config.js

export type Mode = string;

export type ConfigObject<T = any> = {
  [key: string]: T,
};

export type CommonConfigLoad = <T = ConfigObject>(dir: string, mode: Mode, name: string, ignore?: boolean | null) => Promise<T>;
export type CommonConfigMergeSpec = <T = ConfigObject>(appConfig: T, specConfig: ConfigObject) => Promise<T>;

export type CommonConfig = {
  load: CommonConfigLoad, mergeSpec: CommonConfigMergeSpec,
};

// lib/common/file/read.js

export type CommonFileReadJson = <T>(src: string, flat?: boolean) => Promise<T>;
export type CommonFileReadYaml = <T>(src: string, flat?: boolean) => Promise<T>;

export type CommonFileRead = {
  json: CommonFileReadJson,
  yaml: CommonFileReadYaml,
};

// lib/common/file/index.js

export type CommonFile = {
  read: CommonFileRead,
};

// lib/common/init/credential.js

export type Credential<T = DataObject> = T;

export type RequestStaticCredential = <T>() => Promise<Credential<T>>;
export type RequestCredential = <T>(key: string) => Promise<Credential<T>>;

export type Credentials = {
  requestStaticCredential: RequestStaticCredential,
  requestCredential: RequestCredential,
};

export type CommonInitCredential = <T>(config: T) => Promise<Credentials>;

// lib/common/init/emitter.js

export type On = (event: string, ...args: any[]) => void;
export type Off = (event: string, ...args: any[]) => void;
export type Once = (event: string, ...args: any[]) => void;
export type Emit = (event: string, ...args: any[]) => boolean;

export type Emitter = {
  on: On, off: Off, once: Once, emit: Emit,
};

export type CommonInitEmitter = () => Emitter;

// lib/common/init/log.js

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export type LogLabel = string | {
  module: string, level?: LogLevel, [key: string]: any,
};

export type Log = (<T>(o: T) => void) & Record<LogLevel | 'always', <T>(o: T) => void> & {
  setLevel: (level: LogLevel) => void,
};

export type CommonInitLog = (label: LogLabel, indent?: boolean, out?: 'log' | 'error') => Log;

// lib/common/init/index.js

export type CommonInit = {
  credential: CommonInitCredential, emitter: CommonInitEmitter, log: CommonInitLog,
};

// lib/common/security/hash.js

export type HashAlgorithm = 'sha256' | 'bcrypt' | 'argon2';

export type Hasher = {
  hash: (plain: string) => Promise<string>,
  verify: (hashed: string, plain: string) => Promise<boolean>,
};

export type CommonSecurityHash = {
  create: (algorithm: HashAlgorithm) => Hasher,
};

// lib/common/security/apiKey.js

export type ApiKey = {
  apiKey: string, hashedApiKey: string, hashedAlgorithm: HashAlgorithm,
};

export type CommonSecurityApiKey = {
  generate: (algorithm?: HashAlgorithm) => Promise<ApiKey>,
};

// lib/common/security/index.js

export type CommonSecurity = {
  apiKey: CommonSecurityApiKey, hash: CommonSecurityHash,
};

// lib/common/spec/spec.js

export type CommonSpecFromConfig = <T = ConfigObject>(name: string, spec?: T) => Promise<T>;

export type CommonSpec = {
  fromConfig: CommonSpecFromConfig,
};

// lib/common/util/casing.js

export type CommonUtilCasingWord = (word: string) => string;
export type CommonUtilCasingKeys = <T, U>(data: T) => U;

export type CommonUtilCasing = {
  // pascal
  toPascal: CommonUtilCasingWord,
  camelToPascal: CommonUtilCasingWord,
  snakeToPascal: CommonUtilCasingWord,
  kebabToPascal: CommonUtilCasingWord,
  // camel
  toCamel: CommonUtilCasingWord,
  pascalToCamel: CommonUtilCasingWord,
  snakeToCamel: CommonUtilCasingWord,
  kebabToCamel: CommonUtilCasingWord,
  // snake
  toSnake: CommonUtilCasingWord,
  camelToSnake: CommonUtilCasingWord,
  pascalToSnake: CommonUtilCasingWord,
  kebabToSnake: CommonUtilCasingWord,
  // kebab
  toKebab: CommonUtilCasingWord,
  camelToKebab: CommonUtilCasingWord,
  pascalToKebab: CommonUtilCasingWord,
  snakeToKebab: CommonUtilCasingWord,
  // keys
  keysToCamel: CommonUtilCasingKeys,
  keysToPascal: CommonUtilCasingKeys,
  keysToSnake: CommonUtilCasingKeys,
  keysToKebab: CommonUtilCasingKeys,
};

// lib/common/util/cast.js

export type CommonUtilCast = (value: string) => any;

// lib/common/util/date.js

export type CommonUtilDateIso8601 = RegExp;

export type CommonUtilDateIsIsoString = (v: any) => boolean;
export type CommonUtilDateIsString = (v: any) => boolean;
export type CommonUtilDateIsDate = (v: any) => boolean;
export type CommonUtilDateString = (v: Date) => string;

export type CommonUtilDate = {
  iso8601: CommonUtilDateIso8601,

  isIsoString: CommonUtilDateIsIsoString,
  isString: CommonUtilDateIsString,
  isDate: CommonUtilDateIsDate,
  string: CommonUtilDateString,
};

// lib/common/util/url.js

export type SocketUrlString = string;

export type SocketUrlConfig = {
  url: string, [option: string]: string,
};

export type SocketUrlPreObject = {
  url: string, group: string, user: string, [option: string]: string,
};

export type SocketUrlObject = SocketUrlPreObject & {app: string};

export type CommonUtilUrlSocketParse = (string: SocketUrlString) => SocketUrlObject;
export type CommonUtilUrlSocketString = (object: SocketUrlPreObject) => SocketUrlObject;
export type CommonUtilUrlSocketEither = (config: SocketUrlConfig) => SocketUrlObject;

export type CommonUtilUrlSocket = {
  parse: CommonUtilUrlSocketParse, string: CommonUtilUrlSocketString, either: CommonUtilUrlSocketEither,
};

export type CommonUtilUrl = {
  socket: CommonUtilUrlSocket,
};

// lib/common/util/index.js

export type CommonUtil = {
  casing: CommonUtilCasing, cast: CommonUtilCast, date: CommonUtilDate, url: CommonUtilUrl,
};

// lib/common/index.js

export type Common = {
  config: CommonConfig, file: CommonFile, init: CommonInit, security: CommonSecurity, spec: CommonSpec, util: CommonUtil,
};

// const
export declare const common: Common;
