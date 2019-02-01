## Importing production data

### Prerequisites

#### MySQL

The scripts assume that:
- a local instance is running
- there's a `root` user without a password

#### SSH

The import scripts dump production databases on the bastion host (hello.sherlockscore.com) and so SSH access is required.

Example SSH config (`~/.ssh/config`):

```ssh
Host hello.sherlockscore.com
    User cohara
    IdentityFile ~/.ssh/sherlock.key
```

#### Credentials

The scripts will ask for read-only credentials for the production databases. Ask @ops for access.

### App database

To import the production app database:

```console
$ ./database/import-app-database.sh
```

Enter the username and password when prompted.

This will drop and recreate the local `sherlock_app` MySQL database. **Local state will be lost.**

Imported password hashes won't be valid in your local environment. To update a password (in order to impersonate a user):

```console
$ ./bin/rails c
>> User.find_by(email: 'cohara@spacepencil.com').update(password: 'foobarbaz')
```

Make sure the password meets the app requirements (for example, a minimum of 8 chars).

### Reporting database

To import a production reporting database:

```console
$ ./database/import-reporting-database.sh <DATABASE_NAME>
```

Enter the username and password when prompted.

For example, to import `sherlock_data_67bb42ddb8fcbbeb403db4a2f0fd1cb2d3e7e637` ([product #19](https://app.sherlockscore.com/admin/products/19)):

```console
$ ./database/import-reporting-database.sh sherlock_data_67bb42ddb8fcbbeb403db4a2f0fd1cb2d3e7e637
```
