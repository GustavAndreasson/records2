#!/bin/bash
SERVER_IP=$(grep SERVER_PRIVATE_IP $(dirname $0)/../.env | xargs)
while getopts r option
do
  case $option in
  r) SERVER_IP=$(grep SERVER_PUBLIC_IP $(dirname $0)/../.env | xargs);;
  ?) printf "Usage: %s: [-r] (-r for remote deploy)\n" $0
    exit 2;;
  esac
done
SERVER_IP=${SERVER_IP#*=}
echo "Deploying to $SERVER_IP..."

SERVER_USER=$(grep SERVER_USER $(dirname $0)/../.env | xargs)
SERVER_USER=${SERVER_USER#*=}

rsync -avz -e "ssh.exe" --exclude-from "$(dirname $0)/exclude_list.txt" $(dirname $0)/../ $SERVER_USER@$SERVER_IP:records2/

ssh.exe $SERVER_USER@$SERVER_IP 'cd records2 && docker compose -f docker-compose.prod.yml up -d --build'