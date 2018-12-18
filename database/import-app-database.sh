#!/bin/bash

HOST=score-pgdb.spacepencil.net
DATABASE=scoreapp

printf "Enter username: "
read USER

LOCAL_USER="$(whoami)"
LOCAL_DATABASE=score-app-rails_development

set -ex

psql -U "$LOCAL_USER" -c "DROP DATABASE IF EXISTS \"$LOCAL_DATABASE\""
psql -U "$LOCAL_USER" -c "CREATE DATABASE \"$LOCAL_DATABASE\""

ssh -C hello.sherlockscore.com pg_dump -U "$USER" -h "$HOST" "$DATABASE" \
  | sed -e "s/$USER/$LOCAL_USER/g" \
  | egrep -v '^(REVOKE|GRANT)' \
  | psql -U "$LOCAL_USER" "$LOCAL_DATABASE"
