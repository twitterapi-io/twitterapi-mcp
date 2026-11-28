---
name: x-research
description: Research what people are saying on X (Twitter) with the TwitterAPI.io tools. Use when the user asks about tweets, posts, reactions, sentiment, an account's recent activity, who is talking about a topic, or what is trending on X.
---

# Researching X with TwitterAPI.io

The `twitterapi-io` MCP server gives read-only access to public X data. It cannot post, like, follow or send messages.

## Pick the right tool
- A topic, keyword or phrase: `search_tweets`. Use operators to narrow it: `from:handle`, `to:handle`, `"exact phrase"`, `lang:en`, `since:YYYY-MM-DD`, `until:YYYY-MM-DD`, `min_faves:50`, `-filter:replies`, `has:links`. Set `queryType` to `Latest` for recent posts or `Top` for popular ones.
- One account: `get_user_info` (profile and counts), `get_user_about` (extended metadata), `get_user_last_tweets` (recent posts), `get_user_mentions` (posts that mention them).
- An account's audience: `get_user_followers`, `get_user_followings`.
- One post and its reactions: `get_tweets_by_ids` (up to 50 IDs), `get_tweet_replies`, `get_tweet_quotes`, `get_tweet_retweeters`.
- What is trending: `get_trends` with a WOEID (`1` is worldwide).

## Work efficiently
- Each call uses the user's TwitterAPI.io credits. Start with one page (about 20 posts) and fetch more with `next_cursor` only while `has_next_page` is true and the task needs more.
- Prefer one precise search query over many broad ones.

## Report results
- Quote post text exactly. Link each cited post as `https://x.com/<handle>/status/<id>`.
- Give counts (likes, reposts, replies) as returned, with the time you fetched them.
- When summarizing sentiment, say how many posts you read and how you selected them.
