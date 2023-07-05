#!/bin/bash
set -e

MYSQL_HOST=${MYSQL_HOST:-""}
MYSQL_USER=${MYSQL_USER:-""}
MYSQL_PASS=${MYSQL_PASS:-""}

all_dbs="$(mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS -Bse 'show databases')"

for db in $all_dbs; do
  if [[ $db == sherlock_data_* ]]; then
      echo "creating table home_feeds in database $db"
      mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS << EOF
      DROP TABLE if exists  $db.home_feeds;
CREATE TABLE if not exists  $db.home_feeds (
  timestamp bigint(20) NOT NULL,
  activation VARCHAR(250) NOT NULL,
  engagement VARCHAR(250) NOT NULL,
  subject_id int(11) NOT NULL,
  scope enum('user','group') NOT NULL,
  value VARCHAR(250) DEFAULT NULL,
  naration VARCHAR(250) DEFAULT NULL,
  PRIMARY KEY (subject_id,scope, timestamp)
);
EOF
  fi
done
