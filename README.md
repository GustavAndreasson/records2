# Records 2

Browse records from Discogs by user or artist with advanced and fast filtering and sorting possibilities.

[skivsamling.se](http://skivsamling.se)

## Installation

Copy env.template to .env with the appropriate changes

### Development

```sh
npm install
npm run dev
docker-compose up --build
```

### Production

On server run:

```sh
mkdir /directory/of/records2/
```

Add a file .env (copy of env.template) in the records2 directory with correct passwords and keys.

Then run this from development machine (use switch '-r' if not on local network):

```sh
sh dev/deploy.sh
```

Recommended crontab:

```sh
*/3 * * * * cd /home/gustav/records2/ && docker compose -f docker-compose.prod.yml exec -T web python manage.py updaterecords 30 >> /home/gustav/records2/logs/updateRecords.log 2>>/home/gustav/records2/logs/updateRecords-error.log
0 2 * * * cd /home/gustav/records2/ && docker compose -f docker-compose.prod.yml exec -T web python manage.py updatecollections >> /home/gustav/records2/logs/updateCollections.log 2>>/home/gustav/records2/logs/updateCollections-error.log
```

## Admin interface

Create admin user with:

```sh
python manage.py createsuperuser
```

Admin interface can be reached at yoururl/admin

## Import artists

```sh
wget http://discogs-data-dump.s3-us-west-2.amazonaws.com/data/2022/discogs_20220101_artists.xml.gz
gunzip discogs_20220101_artists.xml.gz
python manage.py readartistxml discogs_20220101_artists.xml
```

Adjust file name to get most current artists dump.

## Download covers for created, but not updated records

```sh
python manage.py downloadcovers 100
```

Number limits number of covers that will be downloaded.
