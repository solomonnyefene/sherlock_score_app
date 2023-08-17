#!/bin/bash
set -e

MYSQL_HOST=${MYSQL_HOST:-""}
MYSQL_USER=${MYSQL_USER:-""}
MYSQL_PASS=${MYSQL_PASS:-""}

all_dbs="$(mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS -Bse 'show databases')"

for db in $all_dbs; do
  if [[ $db == sherlock_data_* ]]; then

      echo "Adding most_engaged_user to group_calculations in database $db"
      result=$( mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS -e "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = '$db' AND TABLE_NAME = 'group_calculations' AND COLUMN_NAME = 'most_engaged_user';")
      echo $result
if [[ -z "$result" ]]; then
       echo "Column doesn't exists"
else
mysql -h $MYSQL_HOST -u $MYSQL_USER -p$MYSQL_PASS << EOF
    ALTER TABLE   $db.group_calculations
    DROP COLUMN most_engaged_user 
    
;
EOF
  echo "Column exists"
fi
  fi
done


#!/bin/bash
