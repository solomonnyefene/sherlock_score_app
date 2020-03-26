#!/bin/bash

if [ $# != 1 ]; then
  echo "usage: $0 <database>"
  exit 1
fi

HOST=score-reporting-db.infra.sherlockscore.com
DATABASE="$1"

if [ -z ${MYSQL_REPORTING_DUMP_PASSWORD+x} ]; then
  printf "Enter password: "
  read MYSQL_REPORTING_DUMP_PASSWORD
fi

LOCAL_USER=root

set -ex

mysql -u "$LOCAL_USER" -e "DROP DATABASE IF EXISTS $DATABASE"
mysql -u "$LOCAL_USER" -e "CREATE DATABASE $DATABASE"

mysqldump \
  -u score-app -h "$HOST" -p"$MYSQL_REPORTING_DUMP_PASSWORD" \
  --quick --skip-add-drop-table --skip-add-locks --skip-comments --skip-lock-tables \
  --set-gtid-purged=OFF "$DATABASE" \
  --column-statistics=0 \
  | grep -v DEFINER= \
  | mysql -u "$LOCAL_USER" "$DATABASE"
