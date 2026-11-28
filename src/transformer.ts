/**
 * LLM-friendly response compactor for TwitterAPI.io MCP Server.
 *
 * Raw tweet payloads contain deeply nested author profiles and media metadata
 * (~6.9 KB per tweet; ~120 KB for a 20-tweet page), which bloats agent context
 * windows. This transformer compacts each tweet to ~250 bytes (~25x smaller)
 * while preserving text, timestamps, engagement counts, author identity,
 * reply/thread IDs, and pagination cursors (has_next_page, next_cursor).
 */

export interface CompactTweet {
  id: string;
  text: string;
  createdAt?: string;
  url?: string;
  authorUserName?: string;
  authorDisplayName?: string;
  authorIsBlueVerified?: boolean;
  authorFollowers?: number;
  likeCount?: number;
  retweetCount?: number;
  replyCount?: number;
  quoteCount?: number;
  viewCount?: number;
  isReply?: boolean;
  inReplyToId?: string | null;
  conversationId?: string;
  retweetedTweetId?: string;
  quotedTweetId?: string;
  hasMedia?: boolean;
  mediaCount?: number;
  lang?: string;
}

export interface CompactUser {
  id?: string;
  userName?: string;
  displayName?: string;
  description?: string;
  isVerified?: boolean;
  isBlueVerified?: boolean;
  followers?: number;
  following?: number;
  statusesCount?: number;
  createdAt?: string;
  location?: string;
  profileImageUrl?: string;
}

export interface CompactTrend {
  name?: string;
  query?: string;
  rank?: number;
  url?: string;
  tweetVolume?: number;
}

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function dropEmpty(x: unknown): unknown {
  if (x === null || x === undefined || x === "") return undefined;
  if (Array.isArray(x)) {
    if (x.length === 0) return undefined;
    const cleaned = x.map(dropEmpty).filter((v) => v !== undefined);
    return cleaned.length === 0 ? undefined : cleaned;
  }
  if (typeof x === "object") {
    const out: Record<string, unknown> = {};
    let hasKey = false;
    for (const [k, v] of Object.entries(x)) {
      const cleaned = dropEmpty(v);
      if (cleaned !== undefined) {
        out[k] = cleaned;
        hasKey = true;
      }
    }
    return hasKey ? out : undefined;
  }
  return x;
}

function num(x: unknown): number | undefined {
  if (typeof x === "number") return x;
  if (typeof x === "string" && /^\d+$/.test(x)) return Number(x);
  return undefined;
}

function str(x: unknown): string | undefined {
  return typeof x === "string" ? x : undefined;
}

export function compactTweet(t: unknown): CompactTweet | null {
  if (!isObj(t)) return null;

  const author = isObj(t.author) ? t.author : {};
  const entities = isObj(t.entities) ? t.entities : {};
  const extEntities = isObj(t.extendedEntities) ? t.extendedEntities : {};

  const media = Array.isArray(extEntities.media)
    ? extEntities.media
    : Array.isArray((entities as { media?: unknown }).media)
      ? ((entities as { media?: unknown[] }).media as unknown[])
      : [];

  const out: CompactTweet = {
    id: str(t.id) ?? "",
    text: str(t.text) ?? "",
  };

  const createdAt = str(t.createdAt);
  if (createdAt) out.createdAt = createdAt;
  const url = str(t.url) ?? str(t.twitterUrl);
  if (url) out.url = url;

  const userName = str(author.userName) ?? str(author.screen_name);
  if (userName) out.authorUserName = userName;
  const displayName = str(author.name) ?? str(author.displayName);
  if (displayName) out.authorDisplayName = displayName;
  if (typeof author.isBlueVerified === "boolean") out.authorIsBlueVerified = author.isBlueVerified;
  const followers = num(author.followers) ?? num(author.followersCount);
  if (followers !== undefined) out.authorFollowers = followers;

  const like = num(t.likeCount);
  if (like !== undefined) out.likeCount = like;
  const rt = num(t.retweetCount);
  if (rt !== undefined) out.retweetCount = rt;
  const reply = num(t.replyCount);
  if (reply !== undefined) out.replyCount = reply;
  const quote = num(t.quoteCount);
  if (quote !== undefined) out.quoteCount = quote;
  const view = num(t.viewCount);
  if (view !== undefined) out.viewCount = view;

  if (typeof t.isReply === "boolean") out.isReply = t.isReply;
  if (t.inReplyToId !== undefined) out.inReplyToId = str(t.inReplyToId) ?? null;
  const conv = str(t.conversationId);
  if (conv) out.conversationId = conv;

  if (isObj(t.retweeted_tweet)) {
    const rid = str(t.retweeted_tweet.id);
    if (rid) out.retweetedTweetId = rid;
  }
  if (isObj(t.quoted_tweet)) {
    const qid = str(t.quoted_tweet.id);
    if (qid) out.quotedTweetId = qid;
  }

  if (media.length > 0) {
    out.hasMedia = true;
    out.mediaCount = media.length;
  }

  const lang = str(t.lang);
  if (lang && lang !== "und") out.lang = lang;

  return out;
}

export function compactUser(u: unknown): CompactUser | null {
  if (!isObj(u)) return null;
  const out: CompactUser = {};
  const id = str(u.id) ?? str(u.userId);
  if (id) out.id = id;
  const userName = str(u.userName) ?? str(u.screen_name);
  if (userName) out.userName = userName;
  const displayName = str(u.name) ?? str(u.displayName);
  if (displayName) out.displayName = displayName;
  const desc = str(u.description);
  if (desc) out.description = desc.length > 280 ? desc.slice(0, 280) + "…" : desc;
  if (typeof u.isVerified === "boolean") out.isVerified = u.isVerified;
  if (typeof u.isBlueVerified === "boolean") out.isBlueVerified = u.isBlueVerified;
  const followers = num(u.followers) ?? num(u.followersCount);
  if (followers !== undefined) out.followers = followers;
  const following = num(u.following) ?? num(u.followingCount) ?? num(u.friendsCount);
  if (following !== undefined) out.following = following;
  const statuses = num(u.statusesCount);
  if (statuses !== undefined) out.statusesCount = statuses;
  const createdAt = str(u.createdAt);
  if (createdAt) out.createdAt = createdAt;
  const loc = str(u.location);
  if (loc) out.location = loc;
  const pfp = str(u.profilePicture) ?? str(u.profileImageUrl);
  if (pfp) out.profileImageUrl = pfp;
  return out;
}

export function compactTrend(t: unknown): CompactTrend | null {
  if (!isObj(t)) return null;
  // Unwrap nested {"trend": {"name", "target": {"query"}, "rank"}} objects returned by /twitter/trends
  const inner = isObj(t.trend) ? (t.trend as Record<string, unknown>) : t;
  const out: CompactTrend = {};
  const name = str(inner.name) ?? str(t.name) ?? str(t.trend);
  if (name) out.name = name;
  const target = isObj(inner.target) ? (inner.target as Record<string, unknown>) : undefined;
  const query = str(target?.query) ?? str(inner.query);
  if (query) out.query = query;
  const rank = num(inner.rank);
  if (rank !== undefined) out.rank = rank;
  const url = str(inner.url) ?? str(t.url);
  if (url) out.url = url;
  const vol = num(inner.tweet_volume) ?? num(inner.tweetVolume) ?? num(t.tweet_volume) ?? num(t.tweetVolume);
  if (vol !== undefined) out.tweetVolume = vol;
  return out;
}

function compactArray<T>(
  arr: unknown,
  fn: (x: unknown) => T | null,
): T[] | undefined {
  if (!Array.isArray(arr)) return undefined;
  const out: T[] = [];
  for (const item of arr) {
    const c = fn(item);
    if (c) out.push(c);
  }
  return out;
}

/**
 * Flatten common {data: {...}} wrappers, compact tweet/user/trend collections,
 * and preserve top-level pagination cursors.
 */
export function compactResponse(raw: unknown): unknown {
  if (!isObj(raw)) return raw;

  const payload: Record<string, unknown> = isObj(raw.data)
    ? { ...(raw.data as Record<string, unknown>) }
    : { ...raw };

  const pagination: Record<string, unknown> = {};
  if (typeof raw.has_next_page === "boolean") pagination.has_next_page = raw.has_next_page;
  if (raw.next_cursor !== undefined && raw.next_cursor !== "") pagination.next_cursor = raw.next_cursor;
  if (raw.cursor !== undefined && raw.cursor !== "") pagination.cursor = raw.cursor;

  const out: Record<string, unknown> = {};

  const tweets = compactArray(payload.tweets, compactTweet);
  if (tweets) out.tweets = tweets;
  if (isObj(payload.pin_tweet)) {
    const pt = compactTweet(payload.pin_tweet);
    if (pt) out.pin_tweet = pt;
  }
  if (isObj(payload.tweet) && !out.tweets) {
    const t = compactTweet(payload.tweet);
    if (t) out.tweet = t;
  }

  const users = compactArray(payload.users, compactUser);
  if (users) out.users = users;
  const followers = compactArray(payload.followers, compactUser);
  if (followers) out.followers = followers;
  const followings = compactArray(payload.followings, compactUser);
  if (followings) out.followings = followings;
  const retweeters = compactArray(payload.retweeters, compactUser);
  if (retweeters) out.retweeters = retweeters;

  if (isObj(payload.user) && !out.users) {
    const u = compactUser(payload.user);
    if (u) out.user = u;
  }
  if (isObj(payload.userInfo) && !out.user) {
    const u = compactUser(payload.userInfo);
    if (u) out.user = u;
  }
  if (
    !out.user &&
    !out.tweets &&
    !out.users &&
    !out.trends &&
    isObj(raw.data) &&
    (str((raw.data as Record<string, unknown>).userName) ||
      str((raw.data as Record<string, unknown>).screen_name))
  ) {
    const u = compactUser(raw.data);
    if (u) out.user = u;
  }

  const trends = compactArray(payload.trends, compactTrend);
  if (trends) out.trends = trends;

  Object.assign(out, pagination);

  if (Object.keys(out).length === 0) {
    const cleaned = dropEmpty(raw);
    return cleaned ?? raw;
  }

  return out;
}
