# Score

Setup
---

Install application dependencies:

```sh
$ bundle install
$ brew install redis
```

Initialize the database:

```sh
$ bin/rake db:create && bin/rake db:migrate
```

Initialize and edit your local environment variables:

```sh
$ cp .env.sample .env
$ vim .env
```

Install Yarn & build js dependencies:

```sh
$ brew install yarn
$ yarn
```

Server
---

Run the server:

```sh
$ open http://localhost:3000 && bin/rails s
```

Run webpack server: (separate window)

```sh
$ ./bin/webpack-dev-server --host 127.0.0.1
```

Sidekiq
---

Sidekiq is necessary to refresh the scores.

```sh
$ bundle exec sidekiq
```

Tests
---

```sh
$ bin/rspec
```

Deployment
---

Checkout the code you want deployed, update the tag, and push the new tags.
```
$ git checkout master
$ git tag -f stage
$ git push origin stage -f
$ git tag -f production
$ git push origin production -f
```

Development Setup
---

After following the above set up steps (including sidekiq) you'll need to create and load a scoring database. Note that your product ids must match in the following commands

```sh
$ mysql -uroot -e 'CREATE DATABASE score_data_219411'
$ mysql -uroot score_data_219411 < score_data_219411.sql
```

Then run a rake task to setup a user, account, and product in sherlock:

```sh
$ bin/rake setup:test_user[219411]
```

Then visit [http://localhost:3000](http://localhost:3000) and sign in. Next create a Score by selecting some events and assigning weights.

Finally grab the id for the score and run a worker to update it:

```sh
$ bin/rails c
irb(main):001:0> ScoreFilterWorker.new.perform(Score.last.id)
```

Once that process finishes (in sidekiq), you can view the dashboard here [http://localhost:3000/dashboard](http://localhost:3000/dashboard)


Onboarding
---

To properly create or register a new user and obtain their Kissmetrics auth token, score-app-rails requires core-db access via core-app-rails (hereafter CAR).  Locally, CAR shares core-db with core-app, so devs will have to clone and run both the core-app VM and the CAR server.  Their readme's are found here:
  - [CAR](https://github.com/kissmetrics/core-app-rails/blob/master/README.md)
  - [Core-app](https://github.com/kissmetrics/core-app/blob/master/README.md)

Once both are properly configured and running, you will need to ensure
that the shared environment variables between CAR and score-app-rails are set.  Score-app-rails auths into CAR via a JWT scheme, so both applications will require the following environment variables:
  - JWT_INCOMING_AUDIENCE
  - JWT_INCOMING_ISSUERS
  - JWT_OUTGOING_AUDIENCE
  - JWT_OUTGOING_ISSUERS
  - JWT_SECRET
  - JWT_ALGORITHM

For both applications, both the incoming audience variable and the outgoing issuers variable should refer to itself, and both the incoming issuers variable and the outgoing audience variable should refer to the intended recipient, i.e. the other application.  Both applications should share both the secret and the algorithm.  This completes the set-up for the proper encoding of JWT tokens.

In order to complete the app-to-app authentication, we need to create or use a shared token.  CAR has a table for storing API client tokens.  For authenticating a new score-app-rails application, you will need to create an API token and secret for score-app-rails.  If you plan on communicating with a production instance of Kissmetrics Query API (hereafter QAPI) or production KMNG, you will need to use (or create if they do not exist already) these values from the production core-db instance.  If you only need to communicate with a local QAPI or a local KMNG, you can easily use (or create) these records locally from CAR.  To create locally:

```
$ bin/rails c
> token = SecureRandom.uuid.delete('-')
> secret = SecureRandom.uuid.delete('-')
> client = ApiClient.create(token: token, secret: secret)
> ApiClientPermission.create(api_client: client, score_app: true)
```

This token will be encoded in the JWT payload and used to authenticate and authorize score-app-rails.  The above `token` and `secret` should be stored as the following environment variables in score-app-rails:
  - KM_API_TOKEN
  - KM_API_SECRET

A user may now be registered with score-app-rails via the browser.  Note that new users will have to confirm their email before being granted access to the application.  If you do not have the mailers properly configured locally, you can bypass this step via the rails console in score-app-rails:

```
$ bin/rails c
> user = User.find_by(email: 'jorge-luis-borges@example.com')
> user.confirm
```
