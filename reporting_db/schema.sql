CREATE TABLE last_export (
  ends_at DATETIME NOT NULL
) ENGINE=MyISAM;

CREATE TABLE users (
  id         INT NOT NULL,
  created_at BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  INDEX (created_at)
) ENGINE=MyISAM;

CREATE TABLE events (
  id   INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=MyISAM CHARACTER SET utf8mb4;

CREATE TABLE traits (
  id    TINYINT NOT NULL,
  name  VARCHAR(32) NOT NULL,
  scope ENUM('user', 'group'),
  PRIMARY KEY (id)
) ENGINE=MyISAM;

CREATE TABLE trait_values (
  id       INT NOT NULL,
  trait_id INT NOT NULL,
  value    VARCHAR(192) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=MyISAM CHARACTER SET utf8mb4;

CREATE INDEX trait_id_value ON trait_values (trait_id, value);

CREATE TABLE user_trait_values (
  user_id        INT NOT NULL,
  trait_id       TINYINT NOT NULL,
  first_value_id INT,
  last_value_id  INT NOT NULL,
  PRIMARY KEY (user_id, trait_id)
) ENGINE=MyISAM;

CREATE INDEX last_value_id ON user_trait_values (last_value_id);
