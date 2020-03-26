#!/bin/bash

HOST=sherlockapp.chdkqxsqawco.us-east-1.rds.amazonaws.com

if [ -z ${MYSQL_DUMP_PASSWORD+x} ]; then
  printf "Enter password: "
  read MYSQL_DUMP_PASSWORD
fi

LOCAL_USER=root
LOCAL_DATABASE=sherlock_app

set -ex

mysql -u "$LOCAL_USER" -e "DROP DATABASE IF EXISTS $LOCAL_DATABASE"
mysql -u "$LOCAL_USER" -e "CREATE DATABASE $LOCAL_DATABASE"

mysqldump \
  -u prod-sherlockapp -h "$HOST" -p"$MYSQL_DUMP_PASSWORD" \
  --quick --skip-add-drop-table --skip-add-locks --skip-comments --skip-lock-tables \
  --set-gtid-purged=OFF sherlockapp \
  --column-statistics=0 \
  | grep -v DEFINER= \
  | mysql -u "$LOCAL_USER" "$LOCAL_DATABASE"
