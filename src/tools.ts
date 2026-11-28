/**
 * 12 read-only MCP tools for TwitterAPI.io.
 *
 * Each tool maps 1:1 to a verified production GET endpoint on https://api.twitterapi.io.
 * Responses are automatically compacted for LLM context efficiency while preserving
 * pagination cursors (has_next_page, next_cursor).
 */
import { z } from "zod";
import { twitterApiGet } from "./client.js";
import { compactResponse } from "./transformer.js";

async function twitterApiGetCompact(
  path: string,
  input: Record<string, unknown>,
): Promise<unknown> {
  const raw = await twitterApiGet(path, input);
  return compactResponse(raw);
}

export interface McpTool {
  name: string;
  description: string;
  inputSchema: z.ZodObject<any>;
  call: (input: Record<string, unknown>) => Promise<unknown>;
}

const searchTweetsSchema = z.object({
  query: z
    .string()
    .min(1)
    .describe(
      "Advanced search query string. Supports operators: from:USER, to:USER, since:YYYY-MM-DD, until:YYYY-MM-DD, lang:en, filter:replies, -filter:retweets, has:images, etc. Example: 'from:elonmusk since:2026-01-01 has:images'",
    ),
  queryType: z
    .enum(["Latest", "Top"])
    .describe(
      "'Latest' returns most recent tweets first; 'Top' returns highest-engagement tweets first. Default to 'Latest' for time-sensitive queries.",
    ),
  cursor: z
    .string()
    .optional()
    .describe(
      "Pagination cursor from a previous response's next_cursor field. Omit for the first page (~20 tweets per page).",
    ),
});

const getUserInfoSchema = z.object({
  userName: z
    .string()
    .min(1)
    .describe("X/Twitter handle without the leading @ sign (e.g. 'elonmusk')."),
});

const getUserAboutSchema = z.object({
  userName: z
    .string()
    .min(1)
    .describe("X/Twitter handle without @ to retrieve extended profile metadata."),
});

const getUserFollowersSchema = z.object({
  userName: z
    .string()
    .min(1)
    .describe("X/Twitter handle without @ to fetch followers for."),
  cursor: z
    .string()
    .optional()
    .describe("Pagination cursor from previous response's next_cursor. Omit for the first page."),
  pageSize: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe("Followers per page (default 200, max 200)."),
});

const getUserFollowingsSchema = z.object({
  userName: z
    .string()
    .min(1)
    .describe("X/Twitter handle without @ to fetch accounts this user follows."),
  cursor: z.string().optional().describe("Pagination cursor; omit for the first page."),
  pageSize: z
    .number()
    .int()
    .min(1)
    .max(200)
    .optional()
    .describe("Followings per page (default 200, max 200)."),
});

const getUserLastTweetsSchema = z.object({
  userName: z
    .string()
    .optional()
    .describe("X/Twitter handle without @ (e.g. 'elonmusk'). Provide either userName or userId."),
  userId: z
    .string()
    .optional()
    .describe("Numeric user ID (e.g. '44196397'). Provide either userName or userId."),
  cursor: z.string().optional().describe("Pagination cursor; omit for the first page."),
  includeReplies: z
    .boolean()
    .optional()
    .describe("Include reply tweets in addition to top-level tweets. Default false."),
});

const getUserMentionsSchema = z.object({
  userName: z
    .string()
    .min(1)
    .describe("X/Twitter handle without @ to fetch tweets mentioning @userName."),
  sinceTime: z
    .number()
    .int()
    .optional()
    .describe("Unix timestamp (seconds) lower bound. Omit for no lower bound."),
  untilTime: z
    .number()
    .int()
    .optional()
    .describe("Unix timestamp (seconds) upper bound. Omit for no upper bound."),
  cursor: z.string().optional().describe("Pagination cursor; omit for the first page (~20 per page)."),
});

const getTweetsByIdsSchema = z.object({
  tweet_ids: z
    .string()
    .min(1)
    .describe(
      "Comma-separated numeric tweet IDs (e.g. '1234567890,9876543210'). Batch fetch up to 50 tweets per call.",
    ),
});

const getTweetRepliesSchema = z.object({
  tweetId: z.string().min(1).describe("Numeric ID of the root tweet to fetch replies for."),
  cursor: z.string().optional().describe("Pagination cursor; omit for the first page (~20 per page)."),
  queryType: z
    .enum(["Latest", "Top"])
    .optional()
    .describe("'Latest' or 'Top' sort order for replies. Default 'Latest'."),
});

const getTweetQuotesSchema = z.object({
  tweetId: z.string().min(1).describe("Numeric ID of the tweet to fetch quote-tweets for."),
  sinceTime: z.number().int().optional().describe("Unix timestamp (seconds) lower bound."),
  untilTime: z.number().int().optional().describe("Unix timestamp (seconds) upper bound."),
  includeReplies: z
    .boolean()
    .optional()
    .describe("Include reply-type quote-tweets in addition to top-level. Default false."),
  cursor: z.string().optional().describe("Pagination cursor; omit for the first page (~20 per page)."),
});

const getTweetRetweetersSchema = z.object({
  tweetId: z.string().min(1).describe("Numeric ID of the tweet to fetch retweeters for."),
  cursor: z.string().optional().describe("Pagination cursor; omit for the first page (~20 per page)."),
});

const getTrendsSchema = z.object({
  woeid: z
    .number()
    .int()
    .describe(
      "Yahoo Where-On-Earth ID for the location. Common values: 1 = Worldwide, 23424977 = USA, 23424975 = UK, 23424856 = Japan, 23424848 = India, 23424881 = South Korea.",
    ),
  count: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe("Maximum number of trending topics to return (truncated client-side when below 30)."),
});

export const TOOLS: McpTool[] = [
  {
    name: "search_tweets",
    description:
      "Primary choice for keyword, topic, or date-range tweet searches. Supports full advanced search operators (from:, to:, since:YYYY-MM-DD, until:YYYY-MM-DD, lang:, filter:, -filter:retweets, has:images, OR). Use this instead of get_user_last_tweets whenever querying specific date windows or historical archives (~20 tweets per page).",
    inputSchema: searchTweetsSchema,
    call: async (input) => twitterApiGetCompact("/twitter/tweet/advanced_search", input),
  },
  {
    name: "get_user_info",
    description:
      "Fetch basic profile info for an X/Twitter account by handle: user ID, display name, bio, follower/following counts, verification status, location, and account creation date.",
    inputSchema: getUserInfoSchema,
    call: async (input) => twitterApiGetCompact("/twitter/user/info", input),
  },
  {
    name: "get_user_about",
    description:
      "Fetch extended 'about' profile metadata for an X/Twitter user by screen name when additional profile details are needed beyond get_user_info.",
    inputSchema: getUserAboutSchema,
    call: async (input) => twitterApiGetCompact("/twitter/user_about", input),
  },
  {
    name: "get_user_followers",
    description:
      "Fetch followers of an X/Twitter account in reverse chronological order with compact profile metadata. Paginates via cursor (up to 200 per page).",
    inputSchema: getUserFollowersSchema,
    call: async (input) => twitterApiGetCompact("/twitter/user/followers", input),
  },
  {
    name: "get_user_followings",
    description:
      "Fetch accounts followed by a given X/Twitter user with compact profile metadata. Paginates via cursor (up to 200 per page).",
    inputSchema: getUserFollowingsSchema,
    call: async (input) => twitterApiGetCompact("/twitter/user/followings", input),
  },
  {
    name: "get_user_last_tweets",
    description:
      "Fetch the most recent tweets posted by an X/Twitter user (newest first) using userName or userId. For specific date ranges or keyword filtering, prefer search_tweets.",
    inputSchema: getUserLastTweetsSchema,
    call: async (input) => twitterApiGetCompact("/twitter/user/last_tweets", input),
  },
  {
    name: "get_user_mentions",
    description:
      "Fetch tweets mentioning @userName with optional sinceTime/untilTime Unix timestamp bounds. Paginates via cursor (~20 per page).",
    inputSchema: getUserMentionsSchema,
    call: async (input) => twitterApiGetCompact("/twitter/user/mentions", input),
  },
  {
    name: "get_tweets_by_ids",
    description:
      "Batch-fetch up to 50 tweet objects by comma-separated numeric tweet IDs in a single call.",
    inputSchema: getTweetsByIdsSchema,
    call: async (input) => twitterApiGetCompact("/twitter/tweets", input),
  },
  {
    name: "get_tweet_replies",
    description:
      "Fetch replies to a specific tweet ID (~20 per page), sorted by Latest or Top. Useful for thread and sentiment analysis.",
    inputSchema: getTweetRepliesSchema,
    call: async (input) => twitterApiGetCompact("/twitter/tweet/replies/v2", input),
  },
  {
    name: "get_tweet_quotes",
    description:
      "Fetch quote-tweets referencing a specific tweet ID, with optional Unix timestamp bounds. Paginates via cursor (~20 per page).",
    inputSchema: getTweetQuotesSchema,
    call: async (input) => twitterApiGetCompact("/twitter/tweet/quotes", input),
  },
  {
    name: "get_tweet_retweeters",
    description:
      "Fetch user profiles that retweeted a specific tweet ID (~20 per page). Paginates via cursor.",
    inputSchema: getTweetRetweetersSchema,
    call: async (input) => twitterApiGetCompact("/twitter/tweet/retweeters", input),
  },
  {
    name: "get_trends",
    description:
      "Fetch current trending topics and hashtags for a Yahoo WOEID (1=Worldwide, 23424977=USA, 23424975=UK, 23424856=Japan).",
    inputSchema: getTrendsSchema,
    call: async (input) => {
      // Upstream endpoint returns a minimum batch of 30; honor caller's count parameter client-side.
      const out = (await twitterApiGetCompact("/twitter/trends", input)) as {
        trends?: unknown[];
      } | null;
      const n = typeof input.count === "number" ? input.count : undefined;
      if (out && Array.isArray(out.trends) && n) {
        out.trends = out.trends.slice(0, n);
      }
      return out;
    },
  },
];
