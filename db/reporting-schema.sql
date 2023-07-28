CREATE TABLE `config` (
  timezone VARCHAR(250) NOT NULL,
  lowercase_identifiers BOOLEAN NOT NULL
) CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE `users` (
  id INT NOT NULL PRIMARY KEY,
  tracking_id VARCHAR(250) NOT NULL UNIQUE KEY,
  owner_id VARCHAR(250)
) CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE `groups` (
  id INT NOT NULL PRIMARY KEY,
  tracking_id VARCHAR(250) NOT NULL UNIQUE KEY,
  owner_id VARCHAR(250),
  first_user_id VARCHAR(250)
) CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE `events` (
  id INT NOT NULL PRIMARY KEY,
  name VARCHAR(250) NOT NULL UNIQUE KEY
) CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE `user_traits` (
  id INT NOT NULL PRIMARY KEY,
  name VARCHAR(250) NOT NULL UNIQUE KEY,
  data_type VARCHAR(250) NOT NULL DEFAULT 'string'
) CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE `group_traits` (
  id INT NOT NULL PRIMARY KEY,
  name VARCHAR(250) NOT NULL UNIQUE KEY,
  data_type VARCHAR(250) NOT NULL DEFAULT 'string'
) CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE `trait_values` (
  id INT NOT NULL PRIMARY KEY,
  value VARCHAR(250) NOT NULL
) CHARSET utf8mb4 COLLATE utf8mb4_bin;

CREATE TABLE `user_trait_values` (
  user_id INT NOT NULL,
  trait_id INT NOT NULL,
  last_value_id INT NOT NULL,
  timestamp BIGINT NOT NULL,
  PRIMARY KEY (user_id, trait_id)
);

CREATE TABLE `group_trait_values` (
  group_id INT NOT NULL,
  trait_id INT NOT NULL,
  last_value_id INT NOT NULL,
  timestamp BIGINT NOT NULL,
  PRIMARY KEY (group_id, trait_id)
);

CREATE TABLE `user_event_counts_all_time` (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id),
  INDEX (event_id)
);

CREATE TABLE `user_event_counts_by_day` (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  days_since_epoch INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, days_since_epoch),
  INDEX (event_id, days_since_epoch),
  INDEX (days_since_epoch, user_id)
);

CREATE TABLE `user_event_counts_by_week` (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  weeks_since_epoch INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, weeks_since_epoch)
);

CREATE TABLE `home_feeds` (
  timestamp bigint(20) NOT NULL,
  activation VARCHAR(250) NOT NULL,
  engagement VARCHAR(250) NOT NULL,
  subject_id int(11) NOT NULL,
  subject_name VARCHAR(250) DEFAULT NULL,
  channel_name VARCHAR(250) DEFAULT NULL,
  channel_id int(11) DEFAULT NULL,
  channel_type VARCHAR(250) DEFAULT NULL,
  scope enum('user', 'group') NOT NULL,
  value VARCHAR(250) DEFAULT NULL,
  naration VARCHAR(250) DEFAULT NULL,
  type VARCHAR(250) DEFAULT NULL,
  meta JSON,
  PRIMARY KEY (
    subject_id,
    scope,
    channel_name,
    channel_id,
    timestamp
  )
);

CREATE TABLE `user_event_counts_by_month` (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  months_since_epoch INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, months_since_epoch)
);

CREATE TABLE `user_event_counts_by_year` (
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  year INT NOT NULL,
  count INT NOT NULL,
  PRIMARY KEY (user_id, event_id, year)
);

CREATE TABLE `profile_users` (
  user_id INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, user_id)
);

CREATE TABLE `user_groups` (
  user_id INT NOT NULL,
  group_id INT NOT NULL,
  PRIMARY KEY (user_id, group_id),
  INDEX (group_id, user_id)
);

CREATE TABLE `user_blacklist` (user_id INT NOT NULL PRIMARY KEY);

CREATE TABLE `group_blacklist` (group_id INT NOT NULL PRIMARY KEY);

CREATE TABLE `segment_current_users` (
  segment_id INT NOT NULL,
  user_id INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, user_id)
);

CREATE TABLE `segment_current_groups` (
  segment_id INT NOT NULL,
  group_id INT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, segment_id, group_id)
);

CREATE TABLE `event_weights` (
  event_id INT NOT NULL,
  weight FLOAT NOT NULL,
  profile_id INT NOT NULL,
  PRIMARY KEY (profile_id, event_id),
  INDEX (event_id)
);

CREATE TABLE `user_calculations` (
  profile_id INT NOT NULL,
  user_id INT NOT NULL,
  last_seen INT DEFAULT NULL,
  raw_score INT DEFAULT NULL,
  score FLOAT DEFAULT NULL,
  score_yesterday FLOAT DEFAULT NULL,
  score_last_period FLOAT DEFAULT NULL,
  score_change FLOAT DEFAULT NULL,
  score_trend_slope_7d FLOAT DEFAULT NULL,
  score_trend_intercept_7d FLOAT DEFAULT NULL,
  score_trend_slope_30d FLOAT DEFAULT NULL,
  score_trend_intercept_30d FLOAT DEFAULT NULL,
  events_not_triggered VARCHAR(250) DEFAULT NULL,
  PRIMARY KEY (profile_id, user_id)
);

CREATE TABLE `group_calculations` (
  profile_id INT NOT NULL,
  group_id INT NOT NULL,
  last_seen INT DEFAULT NULL,
  raw_score INT DEFAULT NULL,
  score FLOAT DEFAULT NULL,
  score_yesterday FLOAT DEFAULT NULL,
  score_last_period FLOAT DEFAULT NULL,
  score_change FLOAT DEFAULT NULL,
  score_trend_slope_7d FLOAT DEFAULT NULL,
  score_trend_intercept_7d FLOAT DEFAULT NULL,
  score_trend_slope_30d FLOAT DEFAULT NULL,
  score_trend_intercept_30d FLOAT DEFAULT NULL,
  events_not_triggered VARCHAR(250) DEFAULT NULL,
  event_usage_decreased VARCHAR(250) DEFAULT NULL,
  event_usage_increased VARCHAR(250) DEFAULT NULL,
  top_events_90_days VARCHAR(250) DEFAULT NULL,
  PRIMARY KEY (profile_id, group_id)
);

CREATE TABLE `user_calculations_over_time` (
  profile_id INT NOT NULL,
  user_id INT NOT NULL,
  days_since_epoch INT NOT NULL,
  raw_score INT NOT NULL,
  score FLOAT NOT NULL,
  active BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (profile_id, user_id, days_since_epoch)
);

CREATE TABLE `group_calculations_over_time` (
  profile_id INT NOT NULL,
  group_id INT NOT NULL,
  days_since_epoch INT NOT NULL,
  raw_score INT NOT NULL,
  score FLOAT NOT NULL,
  active BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (profile_id, group_id, days_since_epoch)
);

CREATE TABLE `alert_current_subjects` (
  alert_id INT NOT NULL,
  subject_id INT NOT NULL,
  PRIMARY KEY (alert_id, subject_id)
);

CREATE TABLE `alert_previous_subjects` (
  alert_id INT NOT NULL,
  subject_id INT NOT NULL,
  PRIMARY KEY (alert_id, subject_id)
);

CREATE TABLE `alert_history` (
  alert_id INT NOT NULL,
  start_timestamp INT NOT NULL,
  end_timestamp INT NOT NULL,
  event ENUM("entry", "exit") NOT NULL,
  subject_id INT NOT NULL,
  PRIMARY KEY (alert_id, start_timestamp, event, subject_id)
);

CREATE TABLE `user_deletions` (
  user_id INT NOT NULL,
  tracking_id VARCHAR(250) NOT NULL PRIMARY KEY,
  created_at INT NOT NULL
);

CREATE TABLE `target_executions` (
  `created_at` bigint(20) NOT NULL,
  `updated_at` bigint(20) NOT NULL,
  `refreshed_at` bigint(20) NOT NULL,
  `alert_id` int(11) NOT NULL,
  `target_id` int(11) NOT NULL,
  `status` enum(
    'action_required',
    'scheduled',
    'succeeded',
    'failed',
    'deleted'
  ) NOT NULL,
  `attempts` int(11) NOT NULL DEFAULT '0',
  `detail` json DEFAULT NULL,
  `requests` json DEFAULT NULL,
  `responses` json DEFAULT NULL,
  `scope` enum('user', 'group') NOT NULL,
  `parent_subject_id` int(11) DEFAULT NULL,
  `subject_id` int(11) NOT NULL,
  PRIMARY KEY (
    `refreshed_at`,
    `alert_id`,
    `target_id`,
    `subject_id`
  )
);

CREATE TABLE `insights` (
  `triggered_at` bigint(20) NOT NULL,
  `alert_id` int(11) NOT NULL,
  `connection` VARCHAR(250) NOT NULL,
  `status` enum('failed', 'succeeded') NOT NULL,
  `scope` enum('user', 'group') NOT NULL,
  `parent_subject_id` int(11) DEFAULT NULL,
  `subject_id` int(11) NOT NULL,
  PRIMARY KEY (
    `triggered_at`,
    `alert_id`,
    `connection`,
    `subject_id`,
    `scope`
  )
);