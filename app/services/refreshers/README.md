The pipeline (github.com/sherlockscore/pipeline) is responsible for ingesting raw
data and calculating aggregates in realtime, however the aggregates (event counts,
last values of traits, etc) are only part of the data that we show to customers.

This module is a collection of routines that run periodically in order to build
and cache calculations that are either expensive to calculate (too expensive to
do at runtime), or based on a customer's configuration that is subject to change
at any time.

Customers can configure scoring profiles (change event weights, or add filters)
and can also configure how we organise users into groups. In both cases, we need
to work out which users are part of a profile (the `profile_users` table),
rebuild group mappings (the `user_groups` table), and rebuild expensive user/group
scores and calculations that rely on this configuration (the
`{user,group}_calculations{,_over_time}` tables). When configuration is changed,
we trigger a "refresh" which includes many of the routines in this module. We
also refresh periodically so that the cache remains fresh.

All of this could be done at runtime with some more complicated queries, however
we found that it totally kills performance. With this caching and periodic
refreshing parts of the app are eventually consistent, however this was considered
an acceptable trade-off given that the app dashboards generally load in realtime.
