# Advanced Search Operators Guide (`search_tweets`)

The `search_tweets` tool (`GET /twitter/tweet/advanced_search`) supports standard X/Twitter search operators. Always prefer `search_tweets` over `get_user_last_tweets` when filtering by date range, keywords, media, or engagement.

## Core Operators

| Operator | Meaning | Example |
|---|---|---|
| `from:handle` | Posts authored by `@handle` (no `@`) | `from:openai` |
| `to:handle` | Replies directed to `@handle` | `to:github` |
| `@handle` | Posts mentioning `@handle` | `@modelcontext` |
| `since:YYYY-MM-DD` | Inclusive UTC start date | `since:2026-11-01` |
| `until:YYYY-MM-DD` | Exclusive UTC end date | `until:2026-12-01` |
| `"exact phrase"` | Exact phrase match | `"model context protocol"` |
| `A OR B` | Match either term (uppercase `OR`) | `(cursor OR "claude code") mcp` |
| `-term` | Exclude term or operator | `ai -crypto -giveaway` |
| `-filter:retweets` | Exclude retweets (original posts only) | `from:sama -filter:retweets` |
| `filter:replies` | Replies only (`-filter:replies` excludes replies) | `from:vercel -filter:replies` |
| `has:images` / `has:videos` / `has:links` | Filter by attached media or URLs | `from:nvidia has:images` |
| `lang:xx` | ISO 639-1 language code | `"AI agents" lang:en` |
| `min_faves:N` | Minimum likes threshold | `mcp server min_faves:50` |
| `min_retweets:N` | Minimum retweets threshold | `openai min_retweets:20` |

## Practical Agent Recipes

- **Original posts from an account in a specific week**:
  `from:anthropicai since:2026-11-20 until:2026-11-28 -filter:retweets -filter:replies`
- **High-signal product feedback / brand monitoring**:
  `("yourbrand" OR @yourbrand) -from:yourbrand -filter:retweets lang:en`
- **High-engagement discussions on a technical topic**:
  `("model context protocol" OR "mcp server") min_faves:25 -filter:retweets lang:en`
- **News with external source links**:
  `"earnings call" has:links min_faves:10 lang:en`
