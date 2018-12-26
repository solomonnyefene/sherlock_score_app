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

CREATE TABLE score_parameters (
  profile_id INT NOT NULL,
  duration  INT NOT NULL,
  lambda    FLOAT NOT NULL,
  PRIMARY KEY (profile_id, duration)
) ENGINE=MyISAM;

CREATE VIEW segment_users_dropped AS
  SELECT *
  FROM segment_previous_users
  LEFT JOIN segment_current_users USING (segment_id, user_id, profile_id)
  WHERE segment_current_users.segment_id IS NULL
    AND segment_current_users.user_id IS NULL
    AND segment_current_users.profile_id IS NULL;

CREATE VIEW segment_users_joined AS
  SELECT *
  FROM segment_current_users
  LEFT JOIN segment_previous_users USING (segment_id, user_id, profile_id)
  WHERE segment_previous_users.segment_id IS NULL
    AND segment_previous_users.user_id IS NULL
    AND segment_previous_users.profile_id IS NULL;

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

CREATE VIEW over_time_reporting_days AS
  SELECT 0 AS days_ago UNION SELECT 1 UNION SELECT 2 UNION
  SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION
  SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 10 UNION
  SELECT 11 UNION SELECT 12 UNION SELECT 13 UNION SELECT 14 UNION
  SELECT 15 UNION SELECT 16 UNION SELECT 17 UNION SELECT 18 UNION
  SELECT 19 UNION SELECT 20 UNION SELECT 21 UNION SELECT 22 UNION
  SELECT 23 UNION SELECT 24 UNION SELECT 25 UNION SELECT 26 UNION
  SELECT 27 UNION SELECT 28 UNION SELECT 29 UNION SELECT 30 UNION
  SELECT 31 UNION SELECT 32 UNION SELECT 33 UNION SELECT 34 UNION
  SELECT 35 UNION SELECT 36 UNION SELECT 37 UNION SELECT 38 UNION
  SELECT 39 UNION SELECT 40 UNION SELECT 41 UNION SELECT 42 UNION
  SELECT 43 UNION SELECT 44 UNION SELECT 45 UNION SELECT 46 UNION
  SELECT 47 UNION SELECT 48 UNION SELECT 49 UNION SELECT 50 UNION
  SELECT 51 UNION SELECT 52 UNION SELECT 53 UNION SELECT 54 UNION
  SELECT 55 UNION SELECT 56 UNION SELECT 57 UNION SELECT 58 UNION
  SELECT 59 UNION SELECT 60 UNION SELECT 61 UNION SELECT 62 UNION
  SELECT 63 UNION SELECT 64 UNION SELECT 65 UNION SELECT 66 UNION
  SELECT 67 UNION SELECT 68 UNION SELECT 69 UNION SELECT 70 UNION
  SELECT 71 UNION SELECT 72 UNION SELECT 73 UNION SELECT 74 UNION
  SELECT 75 UNION SELECT 76 UNION SELECT 77 UNION SELECT 78 UNION
  SELECT 79 UNION SELECT 80 UNION SELECT 81 UNION SELECT 82 UNION
  SELECT 83 UNION SELECT 84 UNION SELECT 85 UNION SELECT 86 UNION
  SELECT 87 UNION SELECT 88 UNION SELECT 89;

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

CREATE TABLE user_calculations_over_time (
  profile_id INT NOT NULL,
  user_id INT NOT NULL,
  days_since_epoch INT NOT NULL,
  raw_score INT NOT NULL,
  score FLOAT NOT NULL,
  PRIMARY KEY (profile_id, user_id, days_since_epoch)
) ENGINE=MyISAM;
