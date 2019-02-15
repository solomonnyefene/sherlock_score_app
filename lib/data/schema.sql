CREATE TABLE config (
  timezone VARCHAR(250) NOT NULL,
  lowercase_identifiers BOOLEAN NOT NULL
) ENGINE MyISAM CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE users (
  id INT NOT NULL PRIMARY KEY,
  tracking_id VARCHAR(250) NOT NULL UNIQUE KEY
) ENGINE MyISAM CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE groups (
  id INT NOT NULL PRIMARY KEY,
  tracking_id VARCHAR(250) NOT NULL UNIQUE KEY
) ENGINE MyISAM CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE events (
  id INT NOT NULL PRIMARY KEY,
  name VARCHAR(250) NOT NULL UNIQUE KEY
) ENGINE MyISAM CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE user_traits (
  id INT NOT NULL PRIMARY KEY,
  name VARCHAR(250) NOT NULL UNIQUE KEY
) ENGINE MyISAM CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE group_traits (
  id INT NOT NULL PRIMARY KEY,
  name VARCHAR(250) NOT NULL UNIQUE KEY
) ENGINE MyISAM CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE trait_values (
  id INT NOT NULL PRIMARY KEY,
  value VARCHAR(250) NOT NULL
) ENGINE MyISAM CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE user_trait_values (
  user_id INT NOT NULL,
  trait_id INT NOT NULL,
  last_value_id INT NOT NULL,
  timestamp BIGINT NOT NULL,
  PRIMARY KEY (user_id, trait_id)
) ENGINE=MyISAM;

CREATE TABLE group_trait_values (
  group_id INT NOT NULL,
  trait_id INT NOT NULL,
  last_value_id INT NOT NULL,
  timestamp BIGINT NOT NULL,
  PRIMARY KEY (group_id, trait_id)
) ENGINE=MyISAM;

CREATE TABLE user_event_counts_all_time (
  user_id  INT NOT NULL,
  event_id INT NOT NULL,
  count    INT NOT NULL,
  PRIMARY KEY (user_id, event_id),
  INDEX (event_id)
) ENGINE=MyISAM;

CREATE TABLE user_event_counts_by_day (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  days_since_epoch INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, days_since_epoch),
  INDEX (event_id, days_since_epoch),
  INDEX (days_since_epoch, user_id)
) ENGINE=MyISAM;

CREATE TABLE user_event_counts_by_week (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  weeks_since_epoch INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, weeks_since_epoch)
) ENGINE=MyISAM;

CREATE TABLE user_event_counts_by_month (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  months_since_epoch INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, months_since_epoch)
) ENGINE=MyISAM;

CREATE TABLE user_event_counts_by_year (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  year INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, year)
) ENGINE=MyISAM;

CREATE TABLE profile_users (
  user_id INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, user_id)
) ENGINE=MyISAM;

CREATE TABLE user_groups (
  user_id   INT NOT NULL,
  group_id  INT NOT NULL,
  PRIMARY KEY (user_id, group_id),
  INDEX (group_id, user_id)
) ENGINE=MyISAM;

CREATE TABLE user_blacklist (
  user_id INT NOT NULL PRIMARY KEY
) ENGINE=MyISAM;

CREATE TABLE group_blacklist (
  group_id INT NOT NULL PRIMARY KEY
) ENGINE=MyISAM;

CREATE TABLE segment_current_users (
  segment_id INT NOT NULL,
  user_id    INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, user_id)
) ENGINE=MyISAM;

CREATE TABLE segment_previous_users (
  segment_id INT NOT NULL,
  user_id    INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, user_id)
) ENGINE=MyISAM;

CREATE TABLE segment_current_groups (
  segment_id INT NOT NULL,
  group_id   INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, group_id)
) ENGINE=MyISAM;

CREATE TABLE segment_previous_groups (
  segment_id INT NOT NULL,
  group_id   INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, group_id)
) ENGINE=MyISAM;

CREATE TABLE event_weights (
  event_id INT NOT NULL,
  weight   FLOAT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, event_id),
  INDEX (event_id)
) ENGINE=MyISAM;

CREATE VIEW user_event_scores_by_day AS
  SELECT
    user_id,
    profile_users.profile_id,
    user_event_counts_by_day.event_id,
    days_since_epoch,
    count,
    count * weight AS score
  FROM profile_users
    JOIN user_event_counts_by_day USING (user_id)
    JOIN event_weights
      ON profile_users.profile_id = event_weights.profile_id
      AND user_event_counts_by_day.event_id = event_weights.event_id;

CREATE VIEW user_traits_with_values AS
  SELECT user_id, t.id AS trait_id, t.name AS trait_name, last_value_id,
    tv.value AS last_value
  FROM user_trait_values utv
    JOIN user_traits t ON t.id = utv.trait_id
    JOIN trait_values tv ON tv.id = last_value_id;

CREATE VIEW group_traits_with_values AS
  SELECT group_id, t.id AS trait_id, t.name AS trait_name, last_value_id,
    tv.value AS last_value
  FROM group_trait_values gtv
    JOIN group_traits t ON t.id = gtv.trait_id
    JOIN trait_values tv ON tv.id = last_value_id;

CREATE TABLE user_calculations (
  profile_id INT NOT NULL,
  user_id INT NOT NULL,
  raw_score INT NOT NULL,
  score FLOAT NOT NULL,
  score_yesterday FLOAT NOT NULL,
  score_last_period FLOAT NOT NULL,
  score_change FLOAT NOT NULL,
  PRIMARY KEY (profile_id, user_id)
) ENGINE=MyISAM;

CREATE TABLE group_calculations (
  profile_id INT NOT NULL,
  group_id INT NOT NULL,
  raw_score INT NOT NULL,
  score FLOAT NOT NULL,
  score_yesterday FLOAT NOT NULL,
  score_last_period FLOAT NOT NULL,
  score_change FLOAT NOT NULL,
  PRIMARY KEY (profile_id, group_id)
) ENGINE=MyISAM;

CREATE TABLE user_calculations_over_time (
  profile_id INT NOT NULL,
  user_id INT NOT NULL,
  days_since_epoch INT NOT NULL,
  raw_score INT NOT NULL,
  score FLOAT NOT NULL,
  PRIMARY KEY (profile_id, user_id, days_since_epoch)
) ENGINE=MyISAM;

CREATE TABLE group_calculations_over_time (
  profile_id INT NOT NULL,
  group_id INT NOT NULL,
  days_since_epoch INT NOT NULL,
  raw_score INT NOT NULL,
  score FLOAT NOT NULL,
  PRIMARY KEY (profile_id, group_id, days_since_epoch)
) ENGINE=MyISAM;

CREATE TABLE user_segment_history (
  profile_id INT NOT NULL,
  segment_id INT NOT NULL,
  start_timestamp INT NOT NULL,
  end_timestamp INT NOT NULL,
  event ENUM("entry", "exit") NOT NULL,
  user_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, start_timestamp, event, user_id)
) ENGINE=MyISAM;

CREATE TABLE group_segment_history (
  profile_id INT NOT NULL,
  segment_id INT NOT NULL,
  start_timestamp INT NOT NULL,
  end_timestamp INT NOT NULL,
  event ENUM("entry", "exit") NOT NULL,
  group_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, start_timestamp, event, group_id)
) ENGINE=MyISAM;
