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

Initialize your local environment variables:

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
irb(main):001:0> RefreshWorker.new.perform(Score.last.id)
```

Once that process finishes (in sidekiq), you can view the dashboard here [http://localhost:3000/dashboard](http://localhost:3000/dashboard)


Onboarding
---

A user may now be registered with score-app-rails via the browser.  Note that new users will have to confirm their email before being granted access to the application.  If you do not have the mailers properly configured locally, you can bypass this step via the rails console in score-app-rails:

```
$ bin/rails c
> user = User.find_by(email: 'jorge-luis-borges@example.com')
> user.confirm
```
