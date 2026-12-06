/** Starter questions shared by the #zenith console (server HTML) and the chat dialog. */
export const ZENITH_SUGGESTIONS = [
  'What does NovaScope deliver?',
  'How does Adil take models to production?',
  'What has Adil built for the public sector?',
  'What does Adil build with day to day?',
] as const;

/** Window event the console (fx/zenith) and the launcher use to open the chat, optionally with a first question. */
export const ZENITH_OPEN_EVENT = 'zenith:open';
/** Fired on first hover or focus of the console, so the chat chunk is warm before the first question. */
export const ZENITH_PRELOAD_EVENT = 'zenith:preload';
/** "New chat" in the console: the next open starts an empty conversation. */
export const ZENITH_RESET_EVENT = 'zenith:reset';
export type ZenithOpenDetail = { question?: string };
