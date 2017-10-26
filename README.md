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

Tests
---

```sh
$ bin/rspec
```

Deployment
---

?
