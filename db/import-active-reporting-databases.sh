#!/bin/bash

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
ITERATION=1

psql score-app-rails_development -c "COPY (
  SELECT reporting_database
  FROM products
  WHERE account_id IN (
    SELECT account_id
    FROM subscriptions
    WHERE status='active' OR (
      status='trialing' AND trial_end > now()
    )
  )
) TO STDOUT WITH CSV" | while IFS= read -r database;
do
    echo "Importing $database..."
    "$DIR/import-reporting-database.sh" $database < /dev/null &
    ITERATION=$((ITERATION+1))
    if (( $ITERATION % 10 == 0 )); then wait; fi
done
