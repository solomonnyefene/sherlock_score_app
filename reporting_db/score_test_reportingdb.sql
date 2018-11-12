-- MySQL dump 10.13  Distrib 5.7.22, for osx10.12 (x86_64)
--
-- Host: score-etl-db.spacepencil.net    Database: score_data_9814
-- ------------------------------------------------------
-- Server version	5.7.21-log

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Add ETL user and privs
--

CREATE USER `etl`@`%`;
GRANT ALL PRIVILEGES ON *.* TO `etl`@`%` WITH GRANT OPTION;

--
-- Table structure for table `event_weights`
--

DROP TABLE IF EXISTS `event_weights`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `event_weights` (
  `event_id` int(11) NOT NULL,
  `weight` float NOT NULL,
  `profile_id` int(11) NOT NULL,
  PRIMARY KEY (`event_id`,`profile_id`),
  KEY `profile_event_weights` (`profile_id`,`event_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `events` (
  `id` int(11) NOT NULL,
  `name` varchar(250) COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `group_blacklist`
--

DROP TABLE IF EXISTS `group_blacklist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `group_blacklist` (
  `group_id` int(11) NOT NULL,
  PRIMARY KEY (`group_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `group_trait_values`
--

DROP TABLE IF EXISTS `group_trait_values`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `group_trait_values` (
  `group_id` int(11) NOT NULL,
  `trait_id` int(11) NOT NULL,
  `last_value_id` int(11) NOT NULL,
  PRIMARY KEY (`group_id`,`trait_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `group_traits`
--

DROP TABLE IF EXISTS `group_traits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `group_traits` (
  `id` int(11) NOT NULL,
  `name` varchar(250) COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `group_traits_with_values`
--

DROP TABLE IF EXISTS `group_traits_with_values`;
/*!50001 DROP VIEW IF EXISTS `group_traits_with_values`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `group_traits_with_values` AS SELECT 
 1 AS `group_id`,
 1 AS `trait_id`,
 1 AS `trait_name`,
 1 AS `last_value_id`,
 1 AS `last_value`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `groups`
--

DROP TABLE IF EXISTS `groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `groups` (
  `id` int(11) NOT NULL,
  `tracking_id` varchar(250) COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tracking_id` (`tracking_id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `groups_segments`
--

DROP TABLE IF EXISTS `groups_segments`;
/*!50001 DROP VIEW IF EXISTS `groups_segments`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `groups_segments` AS SELECT 
 1 AS `group_id`,
 1 AS `profile_id`,
 1 AS `segments`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `last_export`
--

DROP TABLE IF EXISTS `last_export`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `last_export` (
  `ends_at` datetime NOT NULL
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `over_time_reporting_days`
--

DROP TABLE IF EXISTS `over_time_reporting_days`;
/*!50001 DROP VIEW IF EXISTS `over_time_reporting_days`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `over_time_reporting_days` AS SELECT 
 1 AS `days_ago`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `profile_users`
--

DROP TABLE IF EXISTS `profile_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `profile_users` (
  `user_id` int(11) NOT NULL,
  `profile_id` int(11) NOT NULL,
  PRIMARY KEY (`profile_id`,`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `score_parameters`
--

DROP TABLE IF EXISTS `score_parameters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `score_parameters` (
  `duration` int(11) NOT NULL,
  `lambda` float NOT NULL,
  `profile_id` int(11) NOT NULL,
  PRIMARY KEY (`profile_id`,`duration`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `segment_current_groups`
--

DROP TABLE IF EXISTS `segment_current_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `segment_current_groups` (
  `segment_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `profile_id` int(11) NOT NULL,
  PRIMARY KEY (`segment_id`,`group_id`,`profile_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `segment_current_users`
--

DROP TABLE IF EXISTS `segment_current_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `segment_current_users` (
  `segment_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `profile_id` int(11) NOT NULL,
  PRIMARY KEY (`segment_id`,`user_id`,`profile_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `segment_previous_groups`
--

DROP TABLE IF EXISTS `segment_previous_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `segment_previous_groups` (
  `segment_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `profile_id` int(11) NOT NULL,
  PRIMARY KEY (`segment_id`,`group_id`,`profile_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `segment_previous_users`
--

DROP TABLE IF EXISTS `segment_previous_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `segment_previous_users` (
  `segment_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `profile_id` int(11) NOT NULL,
  PRIMARY KEY (`segment_id`,`user_id`,`profile_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `segment_users_dropped`
--

DROP TABLE IF EXISTS `segment_users_dropped`;
/*!50001 DROP VIEW IF EXISTS `segment_users_dropped`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `segment_users_dropped` AS SELECT 
 1 AS `segment_id`,
 1 AS `user_id`,
 1 AS `profile_id`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `segment_users_joined`
--

DROP TABLE IF EXISTS `segment_users_joined`;
/*!50001 DROP VIEW IF EXISTS `segment_users_joined`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `segment_users_joined` AS SELECT 
 1 AS `segment_id`,
 1 AS `user_id`,
 1 AS `profile_id`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `trait_values`
--

DROP TABLE IF EXISTS `trait_values`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `trait_values` (
  `id` int(11) NOT NULL,
  `value` varchar(250) COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_blacklist`
--

DROP TABLE IF EXISTS `user_blacklist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_blacklist` (
  `user_id` int(11) NOT NULL,
  PRIMARY KEY (`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_event_counts`
--

DROP TABLE IF EXISTS `user_event_counts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_event_counts` (
  `user_id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `days_ago` int(11) NOT NULL,
  `count` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`event_id`,`days_ago`),
  KEY `event_id` (`event_id`,`days_ago`),
  KEY `days_ago` (`days_ago`,`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_event_counts_all_time`
--

DROP TABLE IF EXISTS `user_event_counts_all_time`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_event_counts_all_time` (
  `user_id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `count` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`event_id`),
  KEY `event_id` (`event_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_event_counts_by_day`
--

DROP TABLE IF EXISTS `user_event_counts_by_day`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_event_counts_by_day` (
  `user_id` int(11) NOT NULL,
  `event_id` int(11) NOT NULL,
  `days_since_epoch` int(11) NOT NULL,
  `count` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`event_id`,`days_since_epoch`),
  KEY `event_id` (`event_id`,`days_since_epoch`),
  KEY `days_since_epoch` (`days_since_epoch`,`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `user_event_profile_scores`
--

DROP TABLE IF EXISTS `user_event_profile_scores`;
/*!50001 DROP VIEW IF EXISTS `user_event_profile_scores`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `user_event_profile_scores` AS SELECT 
 1 AS `user_id`,
 1 AS `profile_id`,
 1 AS `event_id`,
 1 AS `days_ago`,
 1 AS `count`,
 1 AS `score`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `user_event_scores_by_day`
--

DROP TABLE IF EXISTS `user_event_scores_by_day`;
/*!50001 DROP VIEW IF EXISTS `user_event_scores_by_day`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `user_event_scores_by_day` AS SELECT 
 1 AS `user_id`,
 1 AS `profile_id`,
 1 AS `event_id`,
 1 AS `days_since_epoch`,
 1 AS `count`,
 1 AS `score`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `user_groups`
--

DROP TABLE IF EXISTS `user_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_groups` (
  `user_id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`group_id`),
  KEY `group_id` (`group_id`,`user_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_trait_values`
--

DROP TABLE IF EXISTS `user_trait_values`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_trait_values` (
  `user_id` int(11) NOT NULL,
  `trait_id` int(11) NOT NULL,
  `last_value_id` int(11) NOT NULL,
  PRIMARY KEY (`user_id`,`trait_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_traits`
--

DROP TABLE IF EXISTS `user_traits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `user_traits` (
  `id` int(11) NOT NULL,
  `name` varchar(250) COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `user_traits_with_values`
--

DROP TABLE IF EXISTS `user_traits_with_values`;
/*!50001 DROP VIEW IF EXISTS `user_traits_with_values`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `user_traits_with_values` AS SELECT 
 1 AS `user_id`,
 1 AS `trait_id`,
 1 AS `trait_name`,
 1 AS `last_value_id`,
 1 AS `last_value`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `tracking_id` varchar(250) COLLATE utf8mb4_bin NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=MyISAM DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Temporary table structure for view `users_segments`
--

DROP TABLE IF EXISTS `users_segments`;
/*!50001 DROP VIEW IF EXISTS `users_segments`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `users_segments` AS SELECT 
 1 AS `user_id`,
 1 AS `profile_id`,
 1 AS `segments`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `group_traits_with_values`
--

/*!50001 DROP VIEW IF EXISTS `group_traits_with_values`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `group_traits_with_values` AS select `gtv`.`group_id` AS `group_id`,`t`.`id` AS `trait_id`,`t`.`name` AS `trait_name`,`gtv`.`last_value_id` AS `last_value_id`,`tv`.`value` AS `last_value` from ((`group_trait_values` `gtv` join `group_traits` `t` on((`t`.`id` = `gtv`.`trait_id`))) join `trait_values` `tv` on((`tv`.`id` = `gtv`.`last_value_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `groups_segments`
--

/*!50001 DROP VIEW IF EXISTS `groups_segments`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `groups_segments` AS select `segment_current_groups`.`group_id` AS `group_id`,`segment_current_groups`.`profile_id` AS `profile_id`,group_concat(`segment_current_groups`.`segment_id` separator ',') AS `segments` from `segment_current_groups` group by `segment_current_groups`.`group_id`,`segment_current_groups`.`profile_id` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `over_time_reporting_days`
--

/*!50001 DROP VIEW IF EXISTS `over_time_reporting_days`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `over_time_reporting_days` AS select 0 AS `days_ago` union select 1 AS `1` union select 2 AS `2` union select 3 AS `3` union select 4 AS `4` union select 5 AS `5` union select 6 AS `6` union select 7 AS `7` union select 8 AS `8` union select 9 AS `9` union select 10 AS `10` union select 11 AS `11` union select 12 AS `12` union select 13 AS `13` union select 14 AS `14` union select 15 AS `15` union select 16 AS `16` union select 17 AS `17` union select 18 AS `18` union select 19 AS `19` union select 20 AS `20` union select 21 AS `21` union select 22 AS `22` union select 23 AS `23` union select 24 AS `24` union select 25 AS `25` union select 26 AS `26` union select 27 AS `27` union select 28 AS `28` union select 29 AS `29` union select 30 AS `30` union select 31 AS `31` union select 32 AS `32` union select 33 AS `33` union select 34 AS `34` union select 35 AS `35` union select 36 AS `36` union select 37 AS `37` union select 38 AS `38` union select 39 AS `39` union select 40 AS `40` union select 41 AS `41` union select 42 AS `42` union select 43 AS `43` union select 44 AS `44` union select 45 AS `45` union select 46 AS `46` union select 47 AS `47` union select 48 AS `48` union select 49 AS `49` union select 50 AS `50` union select 51 AS `51` union select 52 AS `52` union select 53 AS `53` union select 54 AS `54` union select 55 AS `55` union select 56 AS `56` union select 57 AS `57` union select 58 AS `58` union select 59 AS `59` union select 60 AS `60` union select 61 AS `61` union select 62 AS `62` union select 63 AS `63` union select 64 AS `64` union select 65 AS `65` union select 66 AS `66` union select 67 AS `67` union select 68 AS `68` union select 69 AS `69` union select 70 AS `70` union select 71 AS `71` union select 72 AS `72` union select 73 AS `73` union select 74 AS `74` union select 75 AS `75` union select 76 AS `76` union select 77 AS `77` union select 78 AS `78` union select 79 AS `79` union select 80 AS `80` union select 81 AS `81` union select 82 AS `82` union select 83 AS `83` union select 84 AS `84` union select 85 AS `85` union select 86 AS `86` union select 87 AS `87` union select 88 AS `88` union select 89 AS `89` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `segment_users_dropped`
--

/*!50001 DROP VIEW IF EXISTS `segment_users_dropped`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `segment_users_dropped` AS select `segment_previous_users`.`segment_id` AS `segment_id`,`segment_previous_users`.`user_id` AS `user_id`,`segment_previous_users`.`profile_id` AS `profile_id` from (`segment_previous_users` left join `segment_current_users` on(((`segment_previous_users`.`segment_id` = `segment_current_users`.`segment_id`) and (`segment_previous_users`.`user_id` = `segment_current_users`.`user_id`) and (`segment_previous_users`.`profile_id` = `segment_current_users`.`profile_id`)))) where (isnull(`segment_current_users`.`segment_id`) and isnull(`segment_current_users`.`user_id`) and isnull(`segment_current_users`.`profile_id`)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `segment_users_joined`
--

/*!50001 DROP VIEW IF EXISTS `segment_users_joined`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `segment_users_joined` AS select `segment_current_users`.`segment_id` AS `segment_id`,`segment_current_users`.`user_id` AS `user_id`,`segment_current_users`.`profile_id` AS `profile_id` from (`segment_current_users` left join `segment_previous_users` on(((`segment_current_users`.`segment_id` = `segment_previous_users`.`segment_id`) and (`segment_current_users`.`user_id` = `segment_previous_users`.`user_id`) and (`segment_current_users`.`profile_id` = `segment_previous_users`.`profile_id`)))) where (isnull(`segment_previous_users`.`segment_id`) and isnull(`segment_previous_users`.`user_id`) and isnull(`segment_previous_users`.`profile_id`)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `user_event_profile_scores`
--

/*!50001 DROP VIEW IF EXISTS `user_event_profile_scores`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `user_event_profile_scores` AS select `profile_users`.`user_id` AS `user_id`,`profile_users`.`profile_id` AS `profile_id`,`user_event_counts`.`event_id` AS `event_id`,`user_event_counts`.`days_ago` AS `days_ago`,`user_event_counts`.`count` AS `count`,(`user_event_counts`.`count` * `event_weights`.`weight`) AS `score` from ((`profile_users` join `user_event_counts` on((`profile_users`.`user_id` = `user_event_counts`.`user_id`))) join `event_weights` on(((`profile_users`.`profile_id` = `event_weights`.`profile_id`) and (`user_event_counts`.`event_id` = `event_weights`.`event_id`)))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `user_event_scores_by_day`
--

/*!50001 DROP VIEW IF EXISTS `user_event_scores_by_day`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `user_event_scores_by_day` AS select `profile_users`.`user_id` AS `user_id`,`profile_users`.`profile_id` AS `profile_id`,`user_event_counts_by_day`.`event_id` AS `event_id`,`user_event_counts_by_day`.`days_since_epoch` AS `days_since_epoch`,`user_event_counts_by_day`.`count` AS `count`,(`user_event_counts_by_day`.`count` * `event_weights`.`weight`) AS `score` from ((`profile_users` join `user_event_counts_by_day` on((`profile_users`.`user_id` = `user_event_counts_by_day`.`user_id`))) join `event_weights` on(((`profile_users`.`profile_id` = `event_weights`.`profile_id`) and (`user_event_counts_by_day`.`event_id` = `event_weights`.`event_id`)))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `user_traits_with_values`
--

/*!50001 DROP VIEW IF EXISTS `user_traits_with_values`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `user_traits_with_values` AS select `utv`.`user_id` AS `user_id`,`t`.`id` AS `trait_id`,`t`.`name` AS `trait_name`,`utv`.`last_value_id` AS `last_value_id`,`tv`.`value` AS `last_value` from ((`user_trait_values` `utv` join `user_traits` `t` on((`t`.`id` = `utv`.`trait_id`))) join `trait_values` `tv` on((`tv`.`id` = `utv`.`last_value_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `users_segments`
--

/*!50001 DROP VIEW IF EXISTS `users_segments`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8 */;
/*!50001 SET character_set_results     = utf8 */;
/*!50001 SET collation_connection      = utf8_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`etl`@`%` SQL SECURITY DEFINER */
/*!50001 VIEW `users_segments` AS select `segment_current_users`.`user_id` AS `user_id`,`segment_current_users`.`profile_id` AS `profile_id`,group_concat(`segment_current_users`.`segment_id` separator ',') AS `segments` from `segment_current_users` group by `segment_current_users`.`user_id`,`segment_current_users`.`profile_id` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2018-11-12 13:08:27
