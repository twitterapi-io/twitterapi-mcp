# TwitterAPI.io extension

This extension adds the TwitterAPI.io MCP server (`twitterapi-io`), which gives read-only access to public X (Twitter) data. It cannot post, like, follow or send DMs.

## Tools
- `search_tweets`: advanced search with operators such as `from:`, `since:`, `until:`, `lang:`, `has:`, `min_faves:`. Use `queryType` `Latest` for recent posts, `Top` for popular ones.
- `get_user_info`, `get_user_about`: profile, bio, verification, follower counts, extended metadata.
- `get_user_last_tweets`, `get_user_mentions`: a user's recent posts, or posts mentioning them.
- `get_user_followers`, `get_user_followings`: paginated lists (up to 200 per page).
- `get_tweets_by_ids`: look up to 50 tweets by ID in one call.
- `get_tweet_replies`, `get_tweet_quotes`, `get_tweet_retweeters`: engagement around one tweet.
- `get_trends`: trending topics by WOEID (`1` = worldwide).

## How to use them well
- Results are paginated. When a response has `has_next_page: true`, pass `next_cursor` to get more, and stop when you have enough to answer.
- Every call uses the user's TwitterAPI.io credits, so fetch only the pages the task needs.
- Quote tweet text faithfully and include the tweet URL (`https://x.com/<user>/status/<id>`) when citing a post.

## Setup
The API key comes from the extension setting `TWITTERAPI_IO_API_KEY` (set it during install or with `gemini extensions config twitterapi-io`). Get a key at https://twitterapi.io.

TwitterAPI.io is an independent data API and is not affiliated with X Corp.
