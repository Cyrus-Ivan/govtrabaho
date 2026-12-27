/** Same shape as the English messages, with every leaf a string (used to type translations). */
export type DeepStrings<T> = { [K in keyof T]: T[K] extends string ? string : DeepStrings<T[K]> };
