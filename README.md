# Sherlock Score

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

Initialize local environment variables:

```console
$ cp .env{.sample,}
$ $EDITOR .env
```

Initialize the database:

```console
$ ./bin/rake db:create
$ ./bin/rake db:migrate
```

## App Tier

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

## Worker Tier

Run workers using sidekiq:

```console
$ ./bin/sidekiq
```

## Tests

Run unit tests using rspec:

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

Staging is located at http://app.stage.sherlockscore.com/

Push to production:

```console
$ git checkout master
$ git tag -f production
$ git push origin production -f
```

Production is located at http://app.sherlockscore.com/

## Development Setup

After following the above set up steps (including sidekiq) you'll need to create and load a scoring database. Note that your product ids must match in the following commands

```console
$ mysql -uroot -e 'CREATE DATABASE score_data_219411'
$ mysql -uroot score_data_219411 < score_data_219411.sql
```

Then run a rake task to setup a user, account, and product in sherlock:

```console
$ bin/rake setup:test_user[219411]
```

Then visit [http://localhost:3000](http://localhost:3000) and sign in. Next create a Score by selecting some events and assigning weights.

Finally grab the id for the score and run a worker to update it:

```console
$ bin/rails c
irb(main):001:0> RefreshWorker.new.perform(Score.last.id)
```

Once that process finishes (in sidekiq), you can view the dashboard here [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

## Onboarding

A user may now be registered with score-app-rails via the browser.  Note that new users will have to confirm their email before being granted access to the application.  If you do not have the mailers properly configured locally, you can bypass this step via the rails console in score-app-rails:

```console
$ bin/rails c
> user = User.find_by(email: 'jorge-luis-borges@example.com')
> user.confirm
```
