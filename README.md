# Sherlock Score

Sherlock Score is the rails app behind [sherlockscore.com](https://app.sherlockscore.com).

The app uses data from the [pipeline](https://github.com/kissmetrics/score-pipeline) to calculate
user engagement.

## Setup

Install homebrew dependencies:

```console
$ brew install yarn redis postgresql@9.6 mysql@5.7
```

Install Ruby 2.4.x using either [rvm](https://rvm.io), [rbenv](https://github.com/rbenv/rbenv) or homebrew, e.g.

```console
$ brew install ruby@2.4
$ export PATH="/usr/local/opt/ruby@2.4/bin:/usr/local/lib/ruby/gems/2.4.0/bin:$PATH"
```

Install Ruby dependencies:

```console
$ gem install bundler -v 1.16.1
$ bundle install
```

Install JavaScript dependencies:

```console
$ yarn
```

Configure your local environment:

```console
$ cp .env{.sample,}
$ $EDITOR .env
$ $EDITOR config/database.yml
```

Initialize the database:

```console
$ ./bin/rake db:create
$ ./bin/rake db:migrate
```

To load production data, see [database/README.md](https://github.com/kissmetrics/score-app/tree/master/database)

## Running

Start the required services:

```console
$ brew services start --all
```

### App Tier

Start the webpack server:

```console
$ ./bin/webpack-dev-server
```

In a separate tab, start the rails server:

```console
$ ./bin/rails s
```

Open the app, which listens on port 3000 by default:

```console
$ open http://localhost:3000
```

### Worker Tier

Run workers with sidekiq:

```console
$ ./bin/sidekiq
```

You can run a worker one time using the rails console, for example:

```console
$ ./bin/rails c
>> RefreshWorker.new.perform(107)
```

## Tests

Run unit tests with rspec:

```console
$ ./bin/rspec
```

## Deployment

Staging and production checkout the `stage` and `production` tags every 15 minutes, respectively.

Push to staging:

```console
$ git checkout master
$ git tag -f stage
$ git push origin stage -f
```

Staging is located at https://app.stage.sherlockscore.com/

Push to production:

```console
$ git checkout master
$ git tag -f production
$ git push origin production -f
```

Production is located at https://app.sherlockscore.com/
