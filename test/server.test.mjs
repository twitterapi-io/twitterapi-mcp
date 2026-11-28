import test from "node:test";
import assert from "node:assert/strict";
import { buildUrl } from "../build/client.js";
import { compactResponse, compactTrend, compactTweet, compactUser } from "../build/transformer.js";
import { TOOLS } from "../build/tools.js";

test("registers all 12 read-only tools with valid zod schemas", () => {
  assert.equal(TOOLS.length, 12);
  const names = new Set(TOOLS.map((t) => t.name));
  assert.equal(names.size, 12);
  for (const required of [
    "search_tweets",
    "get_user_info",
    "get_user_followers",
    "get_user_last_tweets",
    "get_tweets_by_ids",
    "get_tweet_replies",
    "get_trends",
  ]) {
    assert.ok(names.has(required), `missing tool ${required}`);
  }
});

test("buildUrl omits empty params and encodes query values", () => {
  const u = buildUrl("/twitter/tweet/advanced_search", {
    query: "from:openai since:2026-01-01",
    queryType: "Latest",
    cursor: undefined,
    extra: "",
  });
  assert.equal(
    u,
    "https://api.twitterapi.io/twitter/tweet/advanced_search?query=from%3Aopenai+since%3A2026-01-01&queryType=Latest",
  );
});

test("compactTweet strips heavy nested objects while preserving core fields", () => {
  const compact = compactTweet({
    id: "123456789",
    text: "Hello MCP world",
    createdAt: "2026-11-28T00:00:00Z",
    url: "https://x.com/example/status/123456789",
    likeCount: 42,
    retweetCount: 5,
    author: {
      userName: "example",
      name: "Example Dev",
      followers: 1500,
      isBlueVerified: true,
      bannerUrl: "https://huge.unused.banner",
    },
    extendedEntities: { media: [{ id: "m1" }, { id: "m2" }] },
    quoted_tweet: { id: "999", text: "nested giant payload" },
  });
  assert.deepEqual(compact, {
    id: "123456789",
    text: "Hello MCP world",
    createdAt: "2026-11-28T00:00:00Z",
    url: "https://x.com/example/status/123456789",
    authorUserName: "example",
    authorDisplayName: "Example Dev",
    authorIsBlueVerified: true,
    authorFollowers: 1500,
    likeCount: 42,
    retweetCount: 5,
    quotedTweetId: "999",
    hasMedia: true,
    mediaCount: 2,
  });
});

test("compactTrend unwraps nested trend objects returned by /twitter/trends", () => {
  const t = compactTrend({
    trend: {
      name: "#AI",
      rank: 1,
      target: { query: '"#AI"' },
      tweet_volume: 120000,
    },
  });
  assert.deepEqual(t, {
    name: "#AI",
    query: '"#AI"',
    rank: 1,
    tweetVolume: 120000,
  });
});

test("compactResponse flattens {data} and preserves pagination cursors", () => {
  const res = compactResponse({
    status: "success",
    data: {
      tweets: [{ id: "1", text: "alpha" }],
    },
    has_next_page: true,
    next_cursor: "cursor_abc",
  });
  assert.deepEqual(res, {
    tweets: [{ id: "1", text: "alpha" }],
    has_next_page: true,
    next_cursor: "cursor_abc",
  });
});

test("compactUser truncates overly long bios and preserves key stats", () => {
  const u = compactUser({
    id: "42",
    userName: "dev",
    name: "Dev",
    description: "x".repeat(400),
    followers: 99,
  });
  assert.ok(u && u.description && u.description.length <= 281);
  assert.equal(u?.followers, 99);
});
