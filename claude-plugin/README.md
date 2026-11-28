# TwitterAPI.io plugin

Read public X (Twitter) data from Claude. The plugin connects Claude to the TwitterAPI.io hosted MCP server and adds an `x-research` skill that helps Claude choose the right tool, keep calls to what the task needs, and cite posts with links.

All tools are read-only. The plugin cannot post, like, follow, send messages or change any account.

## What you get
- **MCP server** `twitterapi-io` at `https://mcp.twitterapi.io/mcp`, with 12 tools: `search_tweets`, `get_user_info`, `get_user_about`, `get_user_last_tweets`, `get_user_mentions`, `get_user_followers`, `get_user_followings`, `get_tweets_by_ids`, `get_tweet_replies`, `get_tweet_quotes`, `get_tweet_retweeters`, `get_trends`.
- **Skill** `x-research`: guidance for searching posts with operators, looking up accounts and engagement, paginating, and reporting results with links.

## Setup
1. Create an account at [twitterapi.io](https://twitterapi.io) and copy your API key from the dashboard.
2. Install the plugin. In Claude Code:

   ```
   /plugin install twitterapi-io --marketplace twitterapi-io/twitterapi-mcp
   ```

   Claude asks for the key once and keeps it in secure storage.
3. Ask something like "Find English posts about MCP servers from the last week with at least 50 likes and summarize the main themes."

## Data and network use
- The plugin connects only to `https://mcp.twitterapi.io/mcp`. Your API key is sent in the `Authorization` header of those requests.
- Tool calls send your query parameters (search terms, handles, post IDs) to TwitterAPI.io, which fetches public X data and returns it to Claude.
- Calls use your TwitterAPI.io account credits. The plugin stores nothing itself. TwitterAPI.io's handling of requests is described in its [privacy policy](https://twitterapi.io/privacy).

## Source and support
- MCP server source: [github.com/twitterapi-io/twitterapi-mcp](https://github.com/twitterapi-io/twitterapi-mcp)
- API documentation: [docs.twitterapi.io](https://docs.twitterapi.io)
- Support: hello@twitterapi.io

TwitterAPI.io is an independent data API and is not affiliated with, endorsed by or sponsored by X Corp.
