# Sherlock Score

Sherlock Score is the rails app behind [sherlockscore.com](https://app.sherlockscore.com).

The app uses data from the [pipeline](https://github.com/sherlockscore/pipeline) to calculate
user engagement.

## Setup

Install Ruby 2.6.x using either [rvm](https://rvm.io), [rbenv](https://github.com/rbenv/rbenv) or homebrew, e.g.

```console
$ brew install ruby
$ export PATH=/usr/local/lib/ruby/gems/2.6.0/bin:/usr/local/opt/ruby/bin:$PATH
```

Install dependencies:

```console
$ brew install yarn redis mysql@5.7
$ gem install bundler -v 1.17.2
$ bundle install
$ yarn
```

It seems that the latest version of XCode tools (12 Beta 3) installs a version of Clang (the C compiler used by default on MacOS) that throws an error on implicit functions used on the native extension code of Puma.
https://stackoverflow.com/questions/63187613/fail-to-bundle-install-puma-4-3-5-or-gem-puma-with-ruby-2-6-6-on-macos-10-15-6
```console
$ bundle config build.puma --with-cflags="-Wno-error=implicit-function-declaration"
```

Configure your local environment:

```console
$ cp .env{.sample,}

# set EDITOR if not already.
$ $EDITOR .env
```

Initialize the database:

```console
$ ./bin/rake db:create
$ ./bin/rake db:migrate
```

To load production data, see [db/README.md](https://github.com/sherlockscore/score-app/tree/master/db)

## Running

Start the required services:

```console
$ brew services start --all
```

### App tier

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

### Worker tier

Run workers with sidekiq:

```console
$ ./bin/sidekiq
```

You can run a worker one time using the rails console, for example:

```console
$ ./bin/rails c
>> RefreshWorker.new.perform([107])
```

## Tests

Run unit tests with rspec:

```console
$ ./bin/rspec
```

### Developers

#### Data overview

We track the following major data entities:
- **users**: a user performs events and has traits
- **groups**: a group has zero or more users, and has traits
- **events**: something a user does at a particular timestamp that's of interest
- **traits**: an attribute that can change over time

The [pipeline](https://github.com/sherlockscore/pipeline) handles an incoming stream
of events and traits. We aren't interested in the raw stream at this stage and
can make do with _aggregates_ of this stream. For example, we only collect event counts
by day, and only keep track of the last value for each trait (by user or group). This
aggregate data is put into a _reporting database_ for consumption by the app.

We have a single traditional _app database_ for tables of app users, accounts, subscriptions,
etc. The app database is managed via Rails migrations and accessed via ActiveRecord. We then
have one reporting database _per customer_, which is created when the customer signs up and which
holds the data they send us. The reporting database schema is currently located in
[db/reporting-schema.sql](https://github.com/sherlockscore/score-app/blob/master/db/reporting-schema.sql).

The pipeline is only responsible for building a subset of the reporting data. Other parts are
eventually consistent. See
[app/services/refreshers](https://github.com/sherlockscore/score-app/tree/master/app/services/refreshers)
for more information.

#### Code overview

It's a typical Rails/React setup. Frontend code lives in `app/javascript` and backend code is split
throughout `app/{controllers,models,services}`. See `app/services/*/README.md` for more information
on the major backend components.

There is a great deal of cruft and tech debt, especially in the controller and JavaScript layers,
from previous MVPs. Refactoring efforts so far have focused on improving test coverage, correctness
and performance of the query layer, given that data accuracy and user experience are important.

#### Operations

See [the wiki](https://github.com/sherlockscore/score-app/wiki) for information.

#### Deployment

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

#### Front-end

We are moving towards a cleaner front-end design system, making use of atomic components to
assemble UIs.

The first step when working on new or existing components is to check Storybook.

```console
yarn run storybook:dev
```

And then visit the [Storybook UI](http://localhost:6006).

This lists all the components in our design system. If the components you need don't exist
yet, feel free to create them and add a story too (the file suffix is `stories.js`).

This is a great way to be able to build your components separate from the data fetching
step so can often be a good way to make progress when the API endpoint isn't ready.

Storybook gets deployed to `https://sherlockscore.github.io/score-app` via TravisCI so will
always display the latest version.
