#!/bin/bash

if [ $# != 1 ]; then
  echo "usage: $0 <database>"
  exit 1
fi

HOST=score-reporting-db.infra.sherlockscore.com
USER=dev_ro
DATABASE="$1"

LOCAL_USER=root

set -ex

mysql -u "$LOCAL_USER" -e "DROP DATABASE IF EXISTS $DATABASE"
mysql -u "$LOCAL_USER" -e "CREATE DATABASE $DATABASE"

ssh -C hello.sherlockscore.com \
    mysqldump \
      -u "$USER" -h "$HOST" -p \
      --quick --skip-add-drop-table --skip-add-locks --skip-comments --skip-lock-tables \
      "$DATABASE" \
  | grep -v DEFINER= \
  | mysql -u "$LOCAL_USER" "$DATABASE"
