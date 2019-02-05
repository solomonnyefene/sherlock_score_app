#!/bin/bash

HOST=app-db-slave.infra.sherlockscore.com

if [ -z ${MYSQL_DUMP_PASSWORD+x} ]; then
  printf "Enter password: "
  read MYSQL_DUMP_PASSWORD
fi

LOCAL_USER=root
LOCAL_DATABASE=sherlock_app

set -ex

mysql -u "$LOCAL_USER" -e "DROP DATABASE IF EXISTS $LOCAL_DATABASE"
mysql -u "$LOCAL_USER" -e "CREATE DATABASE $LOCAL_DATABASE"

ssh -C hello.sherlockscore.com \
    mysqldump \
      -u dev_ro -h "$HOST" -p"$MYSQL_DUMP_PASSWORD" \
      --quick --skip-add-drop-table --skip-add-locks --skip-comments --skip-lock-tables \
      sherlockapp \
  | grep -v DEFINER= \
  | mysql -u "$LOCAL_USER" "$LOCAL_DATABASE"
