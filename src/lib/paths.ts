/** The public pages also have Filipino addresses, for search engines: /help is /fil/help. */
export const isFilipinoPath = (pathname: string) =>
  pathname === '/fil' || pathname.startsWith('/fil/');

/** The same page's plain address: /fil/help → /help. */
export const plainPath = (pathname: string) =>
  isFilipinoPath(pathname) ? pathname.slice('/fil'.length).replace(/^$/, '/') : pathname;
