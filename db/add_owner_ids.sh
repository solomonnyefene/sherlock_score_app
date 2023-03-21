#!/bin/bash
set -e

MYSQL_HOST=${MYSQL_HOST:-""}
MYSQL_USER=${MYSQL_USER:-""}
MYSQL_PASS=${MYSQL_PASS:-""}

all_dbs="$(mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS -Bse 'show databases')"

for db in $all_dbs; do
  if [[ $db == sherlock_data_* ]]; then
      echo "Adding owner_id to groups and users in database $db"
      mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS << EOF
      

    ALTER TABLE   $db.users 
    ADD COLUMN owner_id VARCHAR(250)
 
;

ALTER TABLE   $db.groups 
    ADD COLUMN owner_id VARCHAR(250)
;
EOF
  fi
done
