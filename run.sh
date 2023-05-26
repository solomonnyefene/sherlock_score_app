#!/bin/sh
for s in $(cat /mnt/secret/k8s-sherlock-${env_name} | jq -r "to_entries|map(\"\(.key)=\(.value|tostring)\")|.[]" ) 
  do 
    export $s 
  done
bundle exec rails db:migrate && bundle exec  rails s -b 0.0.0.0
