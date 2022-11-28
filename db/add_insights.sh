#!/bin/bash
set -e

MYSQL_HOST=${MYSQL_HOST:-""}
MYSQL_USER=${MYSQL_USER:-""}
MYSQL_PASS=${MYSQL_PASS:-""}

all_dbs="$(mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS -Bse 'show databases')"

for db in $all_dbs; do
  if [[ $db == sherlock_data_* ]]; then
      echo "creating table insights in database $db"
      mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS << EOF
CREATE TABLE if not exists  $db.insights (
  triggered_at bigint(20) NOT NULL,
  alert_id int(11) NOT NULL,
  connection VARCHAR(250) NOT NULL,
  status enum('failed','succeeded') NOT NULL,
  scope enum('user','group') NOT NULL,
  parent_subject_id int(11) DEFAULT NULL,
  subject_id int(11) NOT NULL,
  PRIMARY KEY (triggered_at,alert_id,connection,subject_id, scope)
);
EOF
  fi
done
