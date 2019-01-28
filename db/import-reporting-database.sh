#!/bin/bash

if [ $# != 1 ]; then
  echo "usage: $0 <database>"
  exit 1
fi

HOST=score-reporting-db.infra.sherlockscore.com
DATABASE="$1"

if [ -z ${MYSQL_DUMP_USER+x} ]; then
  printf "Enter username: "
  read MYSQL_DUMP_USER
fi

LOCAL_USER=root

set -ex

mysql -u "$LOCAL_USER" -e "DROP DATABASE IF EXISTS $DATABASE"
mysql -u "$LOCAL_USER" -e "CREATE DATABASE $DATABASE"

ssh -C hello.sherlockscore.com \
    mysqldump \
      -u "$MYSQL_DUMP_USER" -h "$HOST" -p"$MYSQL_DUMP_PASSWORD" \
      --quick --skip-add-drop-table --skip-add-locks --skip-comments --skip-lock-tables \
      "$DATABASE" \
  | grep -v DEFINER= \
  | mysql -u "$LOCAL_USER" "$DATABASE"
