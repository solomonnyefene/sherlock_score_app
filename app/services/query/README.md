The query layer is responsible for building and executing the SQL required
to generate high-level calculations from the raw reporting data.

The query classes are ORM-like, where you declaratively say what fields
you want in the output, and pass in options to control which data is used
as input. For reference, we decided against an ORM for performance reasons;
we needed tight control over joins.

The query classes are:
- `users.rb`: each output row represents one user
- `user_summary.rb`: each output row represents a summary (collection of aggregates) of one or more users
- `groups.rb`: each output row represents one group
- `groups_summary.rb`: each output row represents a summary (collection of aggregates) of one or more groups
- `events.rb`: each output row represents one event
- `traits.rb`: each output row represents one trait
- `misc.rb`: a mixed bag of queries leftover from the legacy query layer

The queries are designed to be composable. For example, when summarizing
users, the `user_summary.rb` class will call into the user query (`user.rb`).
This was crucial for ensuring that we reuse queries rather than recreate
them (with potential regressions on correctness/performance). The legacy
query layer made this mistake; every dashboard component had its own SQL
query, and it was a nightmare ensuring correctness and making changes
across the board.

A secondary goal is to separate the build and execution stages, so
that it's not tempting to use the database connection's `escape()` facility.
Use prepared statements!
