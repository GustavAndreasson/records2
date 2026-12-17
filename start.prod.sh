#!/bin/sh

while ! nc -z db 3306 ; do
  echo "Waiting for the MySQL Server"
  sleep 3
done

mkdir -p logs
python manage.py migrate --noinput
python manage.py collectstatic --noinput

gunicorn records2.wsgi:application \
  --bind 0.0.0.0:8600 \
  --workers 3 \
  --threads 4 \
  --timeout 2100