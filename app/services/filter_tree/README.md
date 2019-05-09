The filters are used to match users and groups.

Each filter can be represented by a SQL query, and each class
is responsible for building queries for execution elsewhere.

Filters can be combined using a logical operator (And/Or). Each class should
build a query that returns either `user_id` or `group_id` rows (depending on
the scope) so that the queries can be composed using semi/antijoins.

When customers build filters, the frontend constructs JSON structures like:

```json
{
  "type": "and",
  "operands": [
    {"type": "event", "event": "visited site"},
    {"type": "event", "event": "ran report"}
  ]
}
```

Each object is a filter identified by a `type`.

The filter layer carried over from Kissmetrics, so unfortunately
there are cases where it might use `property` rather than `trait`.
Other warts exist, for example the `profile_id` vs. `score_id`
confusion, or the fact that score_config.rb is here despite not
being a filter.
