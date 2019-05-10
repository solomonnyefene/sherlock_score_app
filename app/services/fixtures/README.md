The fixtures module is used to populate a reporting database with fake data.

It's currently only used by the unit tests, but is present here under `app/services`
because the plan is to use the module to generate demo data. Demo data will be used
in the sales process, rather than showing off real data (either our own, or a customer
of ours that has approved it). Demo data will also be used for local development in
place of the production data import scripts.

Grep for `fixtures` in the `spec` directory for example usage.