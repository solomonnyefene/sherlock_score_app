# Score

Setup
---

Install application dependencies:

```sh
$ bundle install
```

Initialize the database:

```sh
$ bin/rake db:create && bin/rake db:migrate
```

Setup your environment variables:

```sh
$ echo "PASSWORD_PEPPER=somethingfancy" > .env
```

Server
---

Run the server:

```sh
$ open http://localhost:3000 && bin/rails s
```

Tests
---

```sh
$ bin/rspec
```

Deployment
---

?
