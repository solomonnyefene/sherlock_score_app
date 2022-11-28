#!/bin/bash
set -e

MYSQL_HOST=${MYSQL_HOST:-""}
MYSQL_USER=${MYSQL_USER:-""}
MYSQL_PASS=${MYSQL_PASS:-""}

all_dbs="$(mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS -Bse 'show databases')"

for db in $all_dbs; do
  if [[ $db == sherlock_data_* ]]; then
      echo "creating table target_executions in database $db"
      mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS << EOF
      DROP TABLE IF EXISTS $db.target_executions;
CREATE TABLE IF NOT EXISTS $db.target_executions (
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  refreshed_at BIGINT NOT NULL,
  alert_id INT NOT NULL,
  target_id INT NOT NULL,
  subject_id INT NOT NULL,
  scope ENUM('user', 'group') NOT NULL,
  parent_subject_id int(11) DEFAULT NULL,
  status ENUM('action_required', 'scheduled', 'succeeded', 'failed', 'deleted') NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  detail JSON DEFAULT NULL,
  requests JSON DEFAULT NULL,
  responses JSON DEFAULT NULL,
  PRIMARY KEY(refreshed_at, alert_id, target_id)
) ENGINE=MyISAM;

EOF
  fi
done
