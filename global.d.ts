declare namespace NodeJS {
    interface Require {
      context(path: string, recursive?: boolean, regExp?: RegExp): any;
    }
  }
  