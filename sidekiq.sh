#!/bin/sh
for s in $(cat /mnt/secret/k8s-sherlock-${env_name} | jq -r "to_entries|map(\"\(.key)=\(.value|tostring)\")|.[]" ) 
  do 
    export $s 
  done
bundle exec  sidekiq -e production
