## Importing production data

### Prerequisites

The import scripts dump production databases on the bastion host (hello.sherlockscore.com) and so SSH access is required.

Example SSH config (`~/.ssh/config`):

```ssh
Host hello.sherlockscore.com
    User cohara
    IdentityFile ~/.ssh/sherlock.key
```

### Credentials

A password for the database's `read_only` user is required on each import. Ask @ops for access.

### App database

To import the production app database:

```console
$ ./database/import-app-database.sh
```

This will drop and recreate the local `score-app-rails_development` PostgreSQL database. **Local state will be lost.**

### Reporting database

To import a production reporting database:

```console
$ ./database/import-reporting-database.sh <NAME>
```

For example, to import `sherlock_data_67bb42ddb8fcbbeb403db4a2f0fd1cb2d3e7e637` ([product #19][(https://app.sherlockscore.com/admin/products/19)):

```console
$ ./database/import-reporting-database.sh sherlock_data_67bb42ddb8fcbbeb403db4a2f0fd1cb2d3e7e637
```
