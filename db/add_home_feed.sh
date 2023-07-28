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
        subject_name VARCHAR(250) DEFAULT NULL,
        channel_name VARCHAR(250) DEFAULT NULL,
        channel_id int(11) DEFAULT NULL,
        channel_type VARCHAR(250) DEFAULT NULL,
        scope enum('user','group') NOT NULL,
        value VARCHAR(250) DEFAULT NULL,
        naration VARCHAR(250) DEFAULT NULL,
        type VARCHAR(250) DEFAULT NULL,
        meta JSON,
        PRIMARY KEY (subject_id,scope, channel_name, channel_id, timestamp)
      );
      
EOF
  fi
done
