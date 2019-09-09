#!/bin/bash

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"

HOST=score-reporting-db.infra.sherlockscore.com
LOCAL_USER=root
DATABASE="$1"

if [ -z ${MYSQL_REPORTING_DUMP_PASSWORD+x} ]; then
  printf "Enter password: "
  read MYSQL_REPORTING_DUMP_PASSWORD
fi

databases="\"$(mysql -u root sherlock_app -e "
  SET GLOBAL  group_concat_max_len = 9999999;
  SELECT GROUP_CONCAT(reporting_database SEPARATOR '\",\"')
  FROM products
  WHERE account_id IN (
    SELECT account_id
    FROM subscriptions
    WHERE status='active' OR (
      status='trialing' AND trial_end > now()
    )
  )
" --batch -N
)\""
databases_spaced=$(echo $databases | tr , ' ' | tr -d \")
databases_no_quotes=$(echo $databases | tr -d \")

db_size=$(mysql  -h"$HOST" \
    -u"score-app" \
    -p"$MYSQL_REPORTING_DUMP_PASSWORD" \
    --silent \
    --skip-column-names \
    -e "SELECT ROUND(SUM(data_length) * 1.2 / 1024 / 1024, 0) \
        FROM information_schema.TABLES \
        WHERE table_schema IN ($databases);")

echo "  > Total aproximated size: $db_size MB"

ssh hello.sherlockscore.com "mysqldump \
    -u score-app -h \"$HOST\" -p\"$MYSQL_REPORTING_DUMP_PASSWORD\" \
    --quick --skip-add-drop-table --skip-add-locks --skip-comments --skip-lock-tables \
    --databases $databases_spaced" \
  | grep -v DEFINER= \
  | pv --progress --eta --size $(echo $db_size)M > temp_dump_file.sql

echo "  > Dropping local reporting databases"
echo $databases_no_quotes | tr , '\n' | while IFS= read -r database;
do
  mysql -u root -e "DROP DATABASE IF EXISTS $database"
done

echo "  > Importing"
pv temp_dump_file.sql | mysql -u root

echo "  > Deleting temp dump file"
rm temp_dump_file.sql
