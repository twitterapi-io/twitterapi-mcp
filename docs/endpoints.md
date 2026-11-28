# TwitterAPI.io Endpoints & Tool Reference

Every MCP tool in `@twitterapi_io/mcp-server` maps 1:1 to a read-only production `GET` endpoint on `https://api.twitterapi.io`.

- **Base URL**: `https://api.twitterapi.io`
- **Authentication**: Header `X-API-Key: <TWITTERAPI_IO_API_KEY>` (get a key at [twitterapi.io](https://twitterapi.io/?utm_source=github_mcp))
- **Pagination**: Pass the returned `next_cursor` string as the `cursor` query parameter on subsequent requests until `has_next_page` is `false`.
- **Retries & Timeouts**: The MCP server retries `429` and `5xx` responses up to 3 times with exponential backoff (`1s`, `2s`, `4s`) and a `30s` per-request timeout.

---

## Tool-to-Endpoint Matrix

| MCP Tool | HTTP Method & Path | Required Parameters | Optional Parameters | Page Size |
|---|---|---|---|---|
| `search_tweets` | `GET /twitter/tweet/advanced_search` | `query`, `queryType` (`Latest` \| `Top`) | `cursor` | ~20 tweets |
| `get_user_info` | `GET /twitter/user/info` | `userName` (no `@`) | — | 1 profile |
| `get_user_about` | `GET /twitter/user_about` | `userName` (no `@`) | — | 1 profile |
| `get_user_followers` | `GET /twitter/user/followers` | `userName` (no `@`) | `cursor`, `pageSize` (1–200) | up to 200 |
| `get_user_followings` | `GET /twitter/user/followings` | `userName` (no `@`) | `cursor`, `pageSize` (1–200) | up to 200 |
| `get_user_last_tweets` | `GET /twitter/user/last_tweets` | `userName` or `userId` | `cursor`, `includeReplies` (`boolean`) | ~20 tweets |
| `get_user_mentions` | `GET /twitter/user/mentions` | `userName` (no `@`) | `sinceTime`, `untilTime` (Unix sec), `cursor` | ~20 tweets |
| `get_tweets_by_ids` | `GET /twitter/tweets` | `tweet_ids` (comma-separated, max 50) | — | up to 50 |
| `get_tweet_replies` | `GET /twitter/tweet/replies/v2` | `tweetId` | `cursor`, `queryType` (`Latest` \| `Top`) | ~20 replies |
| `get_tweet_quotes` | `GET /twitter/tweet/quotes` | `tweetId` | `sinceTime`, `untilTime`, `includeReplies`, `cursor` | ~20 quotes |
| `get_tweet_retweeters` | `GET /twitter/tweet/retweeters` | `tweetId` | `cursor` | ~20 users |
| `get_trends` | `GET /twitter/trends` | `woeid` (integer, e.g. `1` = Worldwide) | `count` (1–50) | up to 50 |

---

## Direct REST Examples

### 1. Advanced Tweet Search (`GET /twitter/tweet/advanced_search`)

```bash
curl -sS "https://api.twitterapi.io/twitter/tweet/advanced_search?query=from%3Aopenai+since%3A2026-01-01&queryType=Latest" \
  -H "X-API-Key: $TWITTERAPI_IO_API_KEY"
```

```python
import os
import requests

resp = requests.get(
    "https://api.twitterapi.io/twitter/tweet/advanced_search",
    headers={"X-API-Key": os.environ["TWITTERAPI_IO_API_KEY"]},
    params={
        "query": "from:openai since:2026-01-01 -filter:retweets",
        "queryType": "Latest",
    },
    timeout=30,
)
resp.raise_for_status()
data = resp.json()
for tweet in data.get("tweets", []):
    print(tweet["id"], tweet["text"])
```

### 2. User Profile Lookup (`GET /twitter/user/info`)

```bash
curl -sS "https://api.twitterapi.io/twitter/user/info?userName=elonmusk" \
  -H "X-API-Key: $TWITTERAPI_IO_API_KEY"
```

### 3. Batch Tweets by IDs (`GET /twitter/tweets`)

Pass up to **50** comma-separated numeric tweet IDs in `tweet_ids`:

```typescript
const ids = ["1850000000000000001", "1850000000000000002"].join(",");
const res = await fetch(
  `https://api.twitterapi.io/twitter/tweets?tweet_ids=${encodeURIComponent(ids)}`,
  { headers: { "X-API-Key": process.env.TWITTERAPI_IO_API_KEY! } },
);
const payload = await res.json();
```

### 4. Tweet Replies (`GET /twitter/tweet/replies/v2`)

```bash
curl -sS "https://api.twitterapi.io/twitter/tweet/replies/v2?tweetId=1850000000000000001&queryType=Latest" \
  -H "X-API-Key: $TWITTERAPI_IO_API_KEY"
```

### 5. Trending Topics (`GET /twitter/trends`)

Common Yahoo WOEID values:
- `1` — Worldwide
- `23424977` — United States
- `23424975` — United Kingdom
- `23424856` — Japan
- `23424848` — India
- `23424881` — South Korea

```bash
curl -sS "https://api.twitterapi.io/twitter/trends?woeid=1" \
  -H "X-API-Key: $TWITTERAPI_IO_API_KEY"
```

---

## Compact Response Shape (MCP Output)

The MCP server compacts nested tweet objects (~6.9 KB raw -> ~250 bytes compact) so results fit cleanly inside LLM context windows:

```json
{
  "tweets": [
    {
      "id": "1850000000000000001",
      "text": "Example post text",
      "createdAt": "Fri Nov 28 06:00:00 +0000 2026",
      "url": "https://x.com/handle/status/1850000000000000001",
      "authorUserName": "handle",
      "authorDisplayName": "Display Name",
      "authorIsBlueVerified": true,
      "authorFollowers": 12450,
      "likeCount": 180,
      "retweetCount": 24,
      "replyCount": 15,
      "quoteCount": 6,
      "viewCount": 14200,
      "hasMedia": true,
      "mediaCount": 1,
      "lang": "en"
    }
  ],
  "has_next_page": true,
  "next_cursor": "DAACCgAC..."
}
```
