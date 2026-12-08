-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: pneumoguard
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `auth_group`
--

DROP TABLE IF EXISTS `auth_group`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_group` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_group`
--

LOCK TABLES `auth_group` WRITE;
/*!40000 ALTER TABLE `auth_group` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_group` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_group_permissions`
--

DROP TABLE IF EXISTS `auth_group_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_group_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `group_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_group_permissions_group_id_permission_id_0cd325b0_uniq` (`group_id`,`permission_id`),
  KEY `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` (`permission_id`),
  CONSTRAINT `auth_group_permissio_permission_id_84c5c92e_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  CONSTRAINT `auth_group_permissions_group_id_b120cbf9_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_group_permissions`
--

LOCK TABLES `auth_group_permissions` WRITE;
/*!40000 ALTER TABLE `auth_group_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_group_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_permission`
--

DROP TABLE IF EXISTS `auth_permission`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_permission` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `content_type_id` int NOT NULL,
  `codename` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_permission_content_type_id_codename_01ab375a_uniq` (`content_type_id`,`codename`),
  CONSTRAINT `auth_permission_content_type_id_2f476e4b_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=61 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_permission`
--

LOCK TABLES `auth_permission` WRITE;
/*!40000 ALTER TABLE `auth_permission` DISABLE KEYS */;
INSERT INTO `auth_permission` VALUES (1,'Can add log entry',1,'add_logentry'),(2,'Can change log entry',1,'change_logentry'),(3,'Can delete log entry',1,'delete_logentry'),(4,'Can view log entry',1,'view_logentry'),(5,'Can add permission',2,'add_permission'),(6,'Can change permission',2,'change_permission'),(7,'Can delete permission',2,'delete_permission'),(8,'Can view permission',2,'view_permission'),(9,'Can add group',3,'add_group'),(10,'Can change group',3,'change_group'),(11,'Can delete group',3,'delete_group'),(12,'Can view group',3,'view_group'),(13,'Can add user',4,'add_user'),(14,'Can change user',4,'change_user'),(15,'Can delete user',4,'delete_user'),(16,'Can view user',4,'view_user'),(17,'Can add content type',5,'add_contenttype'),(18,'Can change content type',5,'change_contenttype'),(19,'Can delete content type',5,'delete_contenttype'),(20,'Can view content type',5,'view_contenttype'),(21,'Can add session',6,'add_session'),(22,'Can change session',6,'change_session'),(23,'Can delete session',6,'delete_session'),(24,'Can view session',6,'view_session'),(25,'Can add patient',7,'add_patient'),(26,'Can change patient',7,'change_patient'),(27,'Can delete patient',7,'delete_patient'),(28,'Can view patient',7,'view_patient'),(29,'Can add clinical assessment',8,'add_clinicalassessment'),(30,'Can change clinical assessment',8,'change_clinicalassessment'),(31,'Can delete clinical assessment',8,'delete_clinicalassessment'),(32,'Can view clinical assessment',8,'view_clinicalassessment'),(33,'Can add x ray image',9,'add_xrayimage'),(34,'Can change x ray image',9,'change_xrayimage'),(35,'Can delete x ray image',9,'delete_xrayimage'),(36,'Can view x ray image',9,'view_xrayimage'),(37,'Can add clinical prediction',10,'add_clinicalprediction'),(38,'Can change clinical prediction',10,'change_clinicalprediction'),(39,'Can delete clinical prediction',10,'delete_clinicalprediction'),(40,'Can view clinical prediction',10,'view_clinicalprediction'),(41,'Can add final prediction',11,'add_finalprediction'),(42,'Can change final prediction',11,'change_finalprediction'),(43,'Can delete final prediction',11,'delete_finalprediction'),(44,'Can view final prediction',11,'view_finalprediction'),(45,'Can add x ray prediction',12,'add_xrayprediction'),(46,'Can change x ray prediction',12,'change_xrayprediction'),(47,'Can delete x ray prediction',12,'delete_xrayprediction'),(48,'Can view x ray prediction',12,'view_xrayprediction'),(49,'Can add doctor',13,'add_doctor'),(50,'Can change doctor',13,'change_doctor'),(51,'Can delete doctor',13,'delete_doctor'),(52,'Can view doctor',13,'view_doctor'),(53,'Can add verification document',14,'add_verificationdocument'),(54,'Can change verification document',14,'change_verificationdocument'),(55,'Can delete verification document',14,'delete_verificationdocument'),(56,'Can view verification document',14,'view_verificationdocument'),(57,'Can add clinic',15,'add_clinic'),(58,'Can change clinic',15,'change_clinic'),(59,'Can delete clinic',15,'delete_clinic'),(60,'Can view clinic',15,'view_clinic');
/*!40000 ALTER TABLE `auth_permission` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user`
--

DROP TABLE IF EXISTS `auth_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_user` (
  `id` int NOT NULL AUTO_INCREMENT,
  `password` varchar(128) NOT NULL,
  `last_login` datetime(6) DEFAULT NULL,
  `is_superuser` tinyint(1) NOT NULL,
  `username` varchar(150) NOT NULL,
  `first_name` varchar(150) NOT NULL,
  `last_name` varchar(150) NOT NULL,
  `email` varchar(254) NOT NULL,
  `is_staff` tinyint(1) NOT NULL,
  `is_active` tinyint(1) NOT NULL,
  `date_joined` datetime(6) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_user`
--

LOCK TABLES `auth_user` WRITE;
/*!40000 ALTER TABLE `auth_user` DISABLE KEYS */;
INSERT INTO `auth_user` VALUES (1,'pbkdf2_sha256$1000000$bgM7fvI6pl8inOEbVZ5SsO$27zLQoVHlfR6xMF3vZ+oc0EbiYwHa6iWtNtteBX5XzM=','2026-11-01 19:14:32.743645',1,'pranay_k','','','khairnarpranay89@gmail.com',1,1,'2026-08-29 13:03:54.496175'),(2,'!WZM7B28l9LDZwaWohgubrua5PcsSBRnsVAavSz94',NULL,0,'ONDC12@gmail.com','xyx','','ONDC12@gmail.com',0,0,'2026-09-11 20:33:48.608786'),(3,'!5uKhphNfL8WWR1wQEBfqJhaeh7lOkuy6H9CNvSXO',NULL,0,'tejasmp1137@gmail.com','tjnjnn','','tejasmp1137@gmail.com',0,0,'2026-09-11 20:37:10.185217'),(4,'!797umuuJyPiH7pyjO9bLUuVkqT862BRzY17BMVps',NULL,0,'c93764895@gmail.com','Docter Test','','c93764895@gmail.com',0,1,'2026-10-31 19:22:12.715981'),(5,'!5Y5LLTEkWIJ8CRdjqlyrxUDkztR5t2yuDmxuROD2',NULL,0,'khairnarpranay0@gmail.com','Pranay Khairnar','','khairnarpranay0@gmail.com',0,1,'2026-11-03 11:50:29.413570');
/*!40000 ALTER TABLE `auth_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user_groups`
--

DROP TABLE IF EXISTS `auth_user_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_user_groups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `group_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_groups_user_id_group_id_94350c0c_uniq` (`user_id`,`group_id`),
  KEY `auth_user_groups_group_id_97559544_fk_auth_group_id` (`group_id`),
  CONSTRAINT `auth_user_groups_group_id_97559544_fk_auth_group_id` FOREIGN KEY (`group_id`) REFERENCES `auth_group` (`id`),
  CONSTRAINT `auth_user_groups_user_id_6a12ed8b_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_user_groups`
--

LOCK TABLES `auth_user_groups` WRITE;
/*!40000 ALTER TABLE `auth_user_groups` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_user_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_user_user_permissions`
--

DROP TABLE IF EXISTS `auth_user_user_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_user_user_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `permission_id` int NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `auth_user_user_permissions_user_id_permission_id_14a6b632_uniq` (`user_id`,`permission_id`),
  KEY `auth_user_user_permi_permission_id_1fbb5f2c_fk_auth_perm` (`permission_id`),
  CONSTRAINT `auth_user_user_permi_permission_id_1fbb5f2c_fk_auth_perm` FOREIGN KEY (`permission_id`) REFERENCES `auth_permission` (`id`),
  CONSTRAINT `auth_user_user_permissions_user_id_a95ead1b_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_user_user_permissions`
--

LOCK TABLES `auth_user_user_permissions` WRITE;
/*!40000 ALTER TABLE `auth_user_user_permissions` DISABLE KEYS */;
/*!40000 ALTER TABLE `auth_user_user_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_admin_log`
--

DROP TABLE IF EXISTS `django_admin_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_admin_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `action_time` datetime(6) NOT NULL,
  `object_id` longtext,
  `object_repr` varchar(200) NOT NULL,
  `action_flag` smallint unsigned NOT NULL,
  `change_message` longtext NOT NULL,
  `content_type_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `django_admin_log_content_type_id_c4bce8eb_fk_django_co` (`content_type_id`),
  KEY `django_admin_log_user_id_c564eba6_fk_auth_user_id` (`user_id`),
  CONSTRAINT `django_admin_log_content_type_id_c4bce8eb_fk_django_co` FOREIGN KEY (`content_type_id`) REFERENCES `django_content_type` (`id`),
  CONSTRAINT `django_admin_log_user_id_c564eba6_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`),
  CONSTRAINT `django_admin_log_chk_1` CHECK ((`action_flag` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_admin_log`
--

LOCK TABLES `django_admin_log` WRITE;
/*!40000 ALTER TABLE `django_admin_log` DISABLE KEYS */;
INSERT INTO `django_admin_log` VALUES (1,'2026-09-06 14:13:52.879481','1','X-Ray - PNEU-000001',1,'[{\"added\": {}}]',9,1),(2,'2026-10-31 19:27:07.302871','3','Docter Test (PENDING)',2,'[{\"changed\": {\"fields\": [\"Is activated\"]}}]',13,1),(3,'2026-10-31 19:27:22.812797','2','tjnjnn (PENDING)',2,'[{\"changed\": {\"fields\": [\"Is activated\"]}}]',13,1),(4,'2026-11-01 19:15:11.374942','3','Docter Test (APPROVED)',2,'[{\"changed\": {\"fields\": [\"Status\"]}}]',13,1),(5,'2026-11-01 19:15:25.992330','1','xyx (REJECTED)',2,'[{\"changed\": {\"fields\": [\"Status\", \"Is activated\"]}}]',13,1),(6,'2026-11-03 11:51:11.933362','4','Pranay Khairnar (APPROVED)',2,'[{\"changed\": {\"fields\": [\"Status\"]}}]',13,1),(7,'2026-11-03 11:52:31.813053','4','Pranay Khairnar (APPROVED)',2,'[{\"changed\": {\"fields\": [\"Is activated\"]}}]',13,1),(8,'2026-11-03 11:52:41.285494','4','Pranay Khairnar (APPROVED)',2,'[{\"changed\": {\"fields\": [\"Is activated\"]}}]',13,1),(9,'2026-11-03 11:59:50.166900','4','Pranay Khairnar (APPROVED)',2,'[{\"changed\": {\"fields\": [\"Is activated\"]}}]',13,1);
/*!40000 ALTER TABLE `django_admin_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_content_type`
--

DROP TABLE IF EXISTS `django_content_type`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_content_type` (
  `id` int NOT NULL AUTO_INCREMENT,
  `app_label` varchar(100) NOT NULL,
  `model` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `django_content_type_app_label_model_76bd3d3b_uniq` (`app_label`,`model`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_content_type`
--

LOCK TABLES `django_content_type` WRITE;
/*!40000 ALTER TABLE `django_content_type` DISABLE KEYS */;
INSERT INTO `django_content_type` VALUES (1,'admin','logentry'),(3,'auth','group'),(2,'auth','permission'),(4,'auth','user'),(5,'contenttypes','contenttype'),(15,'doctors','clinic'),(13,'doctors','doctor'),(14,'doctors','verificationdocument'),(8,'patients','clinicalassessment'),(7,'patients','patient'),(9,'patients','xrayimage'),(10,'predictions','clinicalprediction'),(11,'predictions','finalprediction'),(12,'predictions','xrayprediction'),(6,'sessions','session');
/*!40000 ALTER TABLE `django_content_type` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_migrations`
--

DROP TABLE IF EXISTS `django_migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_migrations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `app` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `applied` datetime(6) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_migrations`
--

LOCK TABLES `django_migrations` WRITE;
/*!40000 ALTER TABLE `django_migrations` DISABLE KEYS */;
INSERT INTO `django_migrations` VALUES (1,'contenttypes','0001_initial','2026-08-29 12:41:16.736872'),(2,'auth','0001_initial','2026-08-29 12:41:17.157372'),(3,'admin','0001_initial','2026-08-29 12:41:17.306612'),(4,'admin','0002_logentry_remove_auto_add','2026-08-29 12:41:17.310817'),(5,'admin','0003_logentry_add_action_flag_choices','2026-08-29 12:41:17.315902'),(6,'contenttypes','0002_remove_content_type_name','2026-08-29 12:41:17.384466'),(7,'auth','0002_alter_permission_name_max_length','2026-08-29 12:41:17.426471'),(8,'auth','0003_alter_user_email_max_length','2026-08-29 12:41:17.438706'),(9,'auth','0004_alter_user_username_opts','2026-08-29 12:41:17.443211'),(10,'auth','0005_alter_user_last_login_null','2026-08-29 12:41:17.478562'),(11,'auth','0006_require_contenttypes_0002','2026-08-29 12:41:17.480460'),(12,'auth','0007_alter_validators_add_error_messages','2026-08-29 12:41:17.485766'),(13,'auth','0008_alter_user_username_max_length','2026-08-29 12:41:17.545971'),(14,'auth','0009_alter_user_last_name_max_length','2026-08-29 12:41:17.595307'),(15,'auth','0010_alter_group_name_max_length','2026-08-29 12:41:17.606442'),(16,'auth','0011_update_proxy_permissions','2026-08-29 12:41:17.611459'),(17,'auth','0012_alter_user_first_name_max_length','2026-08-29 12:41:17.655238'),(18,'sessions','0001_initial','2026-08-29 12:41:17.683734'),(19,'patients','0001_initial','2026-08-29 12:50:41.517698'),(20,'patients','0002_alter_clinicalassessment_id_alter_patient_id_and_more','2026-08-29 13:50:02.843774'),(21,'predictions','0001_initial','2026-08-29 14:02:42.694848'),(22,'doctors','0001_initial','2026-09-11 19:54:46.273519'),(23,'patients','0003_clinicalassessment_oxygen_saturation','2026-10-29 19:23:39.178140'),(24,'patients','0004_clinicalassessment_confirmed_diagnosis_and_more','2026-10-31 18:29:09.892403'),(25,'doctors','0002_doctor_clerk_user_id_doctor_doctor_unique_id_and_more','2026-10-31 20:47:16.135151'),(26,'patients','0005_patient_doctor','2026-10-31 20:47:16.212908'),(27,'patients','0006_migrate_doctor_patient_ids','2026-10-31 20:47:16.237499'),(28,'patients','0007_clinicalassessment_ed_acuity','2026-11-03 18:55:25.675378');
/*!40000 ALTER TABLE `django_migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `django_session`
--

DROP TABLE IF EXISTS `django_session`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `django_session` (
  `session_key` varchar(40) NOT NULL,
  `session_data` longtext NOT NULL,
  `expire_date` datetime(6) NOT NULL,
  PRIMARY KEY (`session_key`),
  KEY `django_session_expire_date_a5c62663` (`expire_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `django_session`
--

LOCK TABLES `django_session` WRITE;
/*!40000 ALTER TABLE `django_session` DISABLE KEYS */;
INSERT INTO `django_session` VALUES ('dd56w6mlb8bico8l7nrr6tpo5wsrjthd','.eJxVjLEOwiAURf-F2RCg0AeO7n4DefBAqgaS0k7Gf1eSDrrc4Z6T82Ie9634vafVL8TOTLLT7xcwPlIdgO5Yb43HVrd1CXwo_KCdXxul5-Vw_wIFexlZ52AKAiMQYoYYzHdmk7QChImscNpINVsBSRBlla3G7BBksCoLcuz9AeuoOBE:1xNb0i:UD0aGTOnZCQfUuGxyvmfE6Dirq64Kuccs0cj04_Xeqs','2026-11-15 19:14:32.747322'),('jh8928syrv9y082a609t3zu9dolbtw5w','.eJxVjMsOwiAQRf-FtSE82gFcuvcbyDAMUjU0Ke3K-O_apAvd3nPOfYmI21rj1nmJUxZnocXpd0tID247yHdst1nS3NZlSnJX5EG7vM6Zn5fD_Tuo2Ou3HnAMOnibgDwwMFpVfGCr0SiLJiQKBGQUIA-hOJ8cOufzSFTIErB4fwDcSThH:1x0JMU:3Cj1mbRs5vtqf_Tf_FOvcZG7Uc78V71zaaE1gsf6L14','2026-09-12 13:44:46.656000'),('k2crchx8roebiq3x4oqhvgtos2na6bjk','.eJxVjMsOwiAQRf-FtSE82gFcuvcbyDAMUjU0Ke3K-O_apAvd3nPOfYmI21rj1nmJUxZnocXpd0tID247yHdst1nS3NZlSnJX5EG7vM6Zn5fD_Tuo2Ou3HnAMOnibgDwwMFpVfGCr0SiLJiQKBGQUIA-hOJ8cOufzSFTIErB4fwDcSThH:1x3Daz:qeDthcYhJtHEkCdFV7cbgopQnArmV1gplf8F7r1qhKM','2026-09-20 14:11:45.720453');
/*!40000 ALTER TABLE `django_session` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctors_clinic`
--

DROP TABLE IF EXISTS `doctors_clinic`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctors_clinic` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `clinic_name` varchar(200) NOT NULL,
  `address` longtext NOT NULL,
  `license_number` varchar(100) NOT NULL,
  `clinic_phone` varchar(15) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `doctor_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `doctor_id` (`doctor_id`),
  CONSTRAINT `doctors_clinic_doctor_id_21457e54_fk_doctors_doctor_id` FOREIGN KEY (`doctor_id`) REFERENCES `doctors_doctor` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctors_clinic`
--

LOCK TABLES `doctors_clinic` WRITE;
/*!40000 ALTER TABLE `doctors_clinic` DISABLE KEYS */;
INSERT INTO `doctors_clinic` VALUES (1,'ABC','Dhule-Chalingaon highway near balaji lons, Dhule.\r\nMohadi','15554862','01234567890','2026-09-11 20:33:48.615977',1),(2,'ABC','Dhule Railway station, Station Road, Green Park, Dhule, Maharashtra, India','5853','07894561231','2026-09-11 20:37:10.191715',2),(3,'XYX','Mohadi Upnagar, Dhule, Maharashtra, India','7413644','07894561231','2026-10-31 19:22:12.747189',3),(4,'Ngnix clinic','Sector 3,Gandhinager,Ahmadabad,Gujrat.','15554889','456321','2026-11-03 11:50:29.416424',4);
/*!40000 ALTER TABLE `doctors_clinic` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctors_doctor`
--

DROP TABLE IF EXISTS `doctors_doctor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctors_doctor` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(254) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `medical_registration_number` varchar(100) NOT NULL,
  `medical_council` varchar(150) NOT NULL,
  `status` varchar(20) NOT NULL,
  `rejection_reason` longtext,
  `is_activated` tinyint(1) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `user_id` int NOT NULL,
  `clerk_user_id` varchar(255) DEFAULT NULL,
  `doctor_unique_id` varchar(180) DEFAULT NULL,
  `patient_sequence` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `medical_registration_number` (`medical_registration_number`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `clerk_user_id` (`clerk_user_id`),
  UNIQUE KEY `doctor_unique_id` (`doctor_unique_id`),
  CONSTRAINT `doctors_doctor_user_id_c371de6c_fk_auth_user_id` FOREIGN KEY (`user_id`) REFERENCES `auth_user` (`id`),
  CONSTRAINT `doctors_doctor_chk_1` CHECK ((`patient_sequence` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctors_doctor`
--

LOCK TABLES `doctors_doctor` WRITE;
/*!40000 ALTER TABLE `doctors_doctor` DISABLE KEYS */;
INSERT INTO `doctors_doctor` VALUES (1,'xyx','ONDC12@gmail.com','07894561231','16266','Maharashtra medical council','REJECTED','',0,'2026-09-11 20:33:48.614141','2026-11-02 17:09:50.485124',2,NULL,'PG-DOC-0001-20260911-16266',1),(2,'tjnjnn','tejasmp1137@gmail.com','07894561231','74447','Maharashtra medical council','PENDING','',0,'2026-09-11 20:37:10.190096','2026-11-02 17:09:50.491889',3,NULL,'PG-DOC-0002-20260911-74447',2),(3,'Docter Test','c93764895@gmail.com','07894561231','789456','Maharashtra medical council','APPROVED','',1,'2026-10-31 19:22:12.744618','2026-11-02 19:17:17.713442',4,'user_3LTPhIKgh7a8eLNAAWJ2Wcz6HdP','PG-DOC-0003-20261031-789456',2),(4,'Pranay Khairnar','khairnarpranay0@gmail.com','7894123751','15544424','Gujarat medical council','APPROVED','',1,'2026-11-03 11:50:29.415837','2026-11-09 21:07:48.819520',5,'user_3LazJNLLX9JQ9hQ0ZkAD551JWsJ','PG-DOC-0004-20261103-15544424',10);
/*!40000 ALTER TABLE `doctors_doctor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `doctors_verificationdocument`
--

DROP TABLE IF EXISTS `doctors_verificationdocument`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `doctors_verificationdocument` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `document_type` varchar(30) NOT NULL,
  `file` varchar(100) NOT NULL,
  `uploaded_at` datetime(6) NOT NULL,
  `doctor_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `doctors_verification_doctor_id_32d6d2e2_fk_doctors_d` (`doctor_id`),
  CONSTRAINT `doctors_verification_doctor_id_32d6d2e2_fk_doctors_d` FOREIGN KEY (`doctor_id`) REFERENCES `doctors_doctor` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `doctors_verificationdocument`
--

LOCK TABLES `doctors_verificationdocument` WRITE;
/*!40000 ALTER TABLE `doctors_verificationdocument` DISABLE KEYS */;
INSERT INTO `doctors_verificationdocument` VALUES (1,'DOCTOR_LICENSE','verification_documents/image_3.jpg','2026-09-11 20:33:48.624361',1),(2,'CLINIC_LICENSE','verification_documents/134301476804046182.jpg','2026-09-11 20:33:48.632118',1),(3,'DOCTOR_LICENSE','verification_documents/134310029917819478.jpg','2026-09-11 20:37:10.196355',2),(4,'CLINIC_LICENSE','verification_documents/wallpapersden.com_developer-minimal_1920x1080.jpg','2026-09-11 20:37:10.198904',2),(5,'DOCTOR_LICENSE','verification_documents/134337157953649514.jpg','2026-10-31 19:22:12.761341',3),(6,'CLINIC_LICENSE','verification_documents/134310029917819478_0CTbe7l.jpg','2026-10-31 19:22:12.776239',3),(7,'AUTHORIZATION','verification_documents/mental-health-logo-template_23-2148807610.jpg','2026-10-31 19:22:12.783499',3),(8,'DOCTOR_LICENSE','verification_documents/134310029917819478_8piwVnB.jpg','2026-11-03 11:50:29.418871',4),(9,'CLINIC_LICENSE','verification_documents/Untitled.png','2026-11-03 11:50:29.420044',4),(10,'AUTHORIZATION','verification_documents/wallpapersden_eAi33kl.com_developer-minimal_1920x1080.jpg','2026-11-03 11:50:29.421227',4);
/*!40000 ALTER TABLE `doctors_verificationdocument` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patients_clinicalassessment`
--

DROP TABLE IF EXISTS `patients_clinicalassessment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `patients_clinicalassessment` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `cough` tinyint(1) NOT NULL,
  `fever` tinyint(1) NOT NULL,
  `dyspnea` tinyint(1) NOT NULL,
  `chest_pain` tinyint(1) NOT NULL,
  `sputum` tinyint(1) NOT NULL,
  `confusion` tinyint(1) NOT NULL,
  `temperature` double DEFAULT NULL,
  `heart_rate` int unsigned DEFAULT NULL,
  `respiratory_rate` int unsigned DEFAULT NULL,
  `systolic_bp` int unsigned DEFAULT NULL,
  `diastolic_bp` int unsigned DEFAULT NULL,
  `urea` double DEFAULT NULL,
  `age_65_plus` tinyint(1) NOT NULL,
  `curb65_score` int unsigned DEFAULT NULL,
  `medical_history` longtext NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `patient_id` bigint NOT NULL,
  `oxygen_saturation` double DEFAULT NULL,
  `confirmed_diagnosis` varchar(20) NOT NULL,
  `diagnosed_by` varchar(100) NOT NULL,
  `diagnosis_confirmed_at` datetime(6) DEFAULT NULL,
  `diagnosis_notes` longtext NOT NULL,
  `ed_acuity` double DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `patients_clinicalassessment_patient_id_2c2884b0_fk` (`patient_id`),
  CONSTRAINT `patients_clinicalassessment_patient_id_2c2884b0_fk` FOREIGN KEY (`patient_id`) REFERENCES `patients_patient` (`id`),
  CONSTRAINT `patients_clinicalassessment_chk_1` CHECK ((`heart_rate` >= 0)),
  CONSTRAINT `patients_clinicalassessment_chk_2` CHECK ((`respiratory_rate` >= 0)),
  CONSTRAINT `patients_clinicalassessment_chk_3` CHECK ((`systolic_bp` >= 0)),
  CONSTRAINT `patients_clinicalassessment_chk_4` CHECK ((`diastolic_bp` >= 0)),
  CONSTRAINT `patients_clinicalassessment_chk_5` CHECK ((`curb65_score` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patients_clinicalassessment`
--

LOCK TABLES `patients_clinicalassessment` WRITE;
/*!40000 ALTER TABLE `patients_clinicalassessment` DISABLE KEYS */;
INSERT INTO `patients_clinicalassessment` VALUES (1,1,1,1,0,1,0,38.5,110,32,90,60,8,1,4,'Previous respiratory illness','2026-08-29 14:43:22.740776',1,NULL,'PENDING','',NULL,'',NULL),(2,1,0,1,0,1,0,7.1,61,13,120,77,4.8,0,0,'','2026-09-12 08:53:32.992738',2,NULL,'PENDING','',NULL,'',NULL),(3,0,0,0,0,0,0,NULL,NULL,NULL,NULL,NULL,NULL,0,0,'','2026-09-12 09:21:28.408319',2,NULL,'PENDING','',NULL,'',NULL),(4,1,1,0,1,1,0,109,86,19,121,80,5.7,0,0,'','2026-09-12 09:22:21.428773',2,NULL,'PENDING','',NULL,'',NULL),(5,1,1,1,1,1,1,106,82,21,130,82,6.3,0,1,'','2026-09-12 10:12:42.919393',3,NULL,'PENDING','',NULL,'',NULL),(6,1,1,1,1,1,1,85,80,20,130,88,3.2,0,1,'','2026-10-29 17:44:48.031458',2,NULL,'PENDING','',NULL,'',NULL),(7,1,0,1,1,1,0,85,99,22,130,92,4.2,0,0,'','2026-10-29 18:29:27.092085',3,NULL,'PENDING','',NULL,'',NULL),(8,1,1,1,1,1,1,88,85,17,130,100,4.5,0,1,'From sometime she ill','2026-10-29 19:08:09.774007',4,NULL,'PENDING','',NULL,'',NULL),(9,1,1,1,1,1,0,40,80,19,130,85,3.2,0,0,'','2026-10-29 19:27:05.255846',4,97,'PENDING','',NULL,'',NULL),(10,1,1,1,1,1,0,35,76,20,122,82,2.2,0,0,'','2026-10-29 19:44:34.425225',5,100,'PENDING','',NULL,'',NULL),(11,1,1,1,1,1,1,38,80,25,125,85,4,0,1,'','2026-10-29 19:46:25.053604',5,99,'PENDING','',NULL,'',NULL),(12,1,0,0,1,1,1,40,80,20,122,95,3.3,0,1,'','2026-11-03 11:34:33.849036',6,94,'PENDING','',NULL,'',NULL),(13,1,1,1,1,1,1,45,80,22,126,88,3.6,0,1,'','2026-11-03 12:41:07.584478',7,92,'PENDING','',NULL,'',NULL),(14,1,1,1,1,1,1,44,80,22,123,82,4.5,0,1,'','2026-11-03 18:58:00.369140',8,95,'PENDING','',NULL,'',NULL),(15,1,1,0,1,1,0,38,74,19,122,81,2.5,0,0,'','2026-11-07 05:25:59.303286',9,98,'PENDING','',NULL,'',NULL),(16,1,1,1,1,1,1,45,88,26,130,90,4.2,0,1,'','2026-11-07 17:46:26.471125',10,92,'PENDING','',NULL,'',NULL),(17,1,0,0,1,1,0,39,74,19,123,82,2.2,0,0,'','2026-11-07 18:10:37.813465',10,96,'PENDING','',NULL,'',NULL),(18,1,0,0,1,1,0,39,74,19,123,82,2.2,0,0,'','2026-11-07 18:10:50.820914',10,96,'PENDING','',NULL,'',NULL),(19,1,0,0,1,1,0,39,74,20,123,82,2.2,0,0,'','2026-11-07 18:12:30.040079',10,96,'PENDING','',NULL,'',NULL),(20,1,0,0,1,1,0,39,74,19,123,82,1.9,0,0,'','2026-11-07 18:17:23.122354',10,96,'PENDING','',NULL,'',NULL),(21,1,1,1,1,1,1,45,90,28,132,90,4.5,0,1,'','2026-11-07 18:35:25.417438',11,90,'PENDING','',NULL,'',NULL),(22,1,1,1,1,1,1,42,82,24,110,70,7.8,1,3,'','2026-11-07 18:38:51.315723',12,92,'PENDING','',NULL,'',NULL),(23,1,1,1,0,1,1,44,80,23,110,70,4.5,1,2,'','2026-11-07 19:22:19.519831',13,90,'PENDING','',NULL,'',NULL),(24,1,1,1,1,1,0,42,80,24,110,70,5,1,1,'','2026-11-07 19:24:04.322771',13,91,'PENDING','',NULL,'',NULL),(25,1,1,1,1,1,1,45,85,24,108,68,8,1,3,'','2026-11-07 19:25:39.255844',13,89,'PENDING','',NULL,'',NULL),(26,1,1,1,1,1,1,44,84,24,108,68,4.9,1,2,'','2026-11-09 18:29:48.051911',13,91,'PENDING','',NULL,'',NULL),(27,1,1,1,1,1,1,NULL,NULL,30,100,60,19,1,5,'','2026-11-09 18:51:51.621832',14,94,'PENDING','',NULL,'',NULL),(28,1,1,1,1,1,1,44,84,28,99,60,18,1,4,'','2026-11-09 18:54:31.062064',14,92,'PENDING','',NULL,'',NULL),(29,1,1,1,1,1,1,44,82,29,98,62,16,1,3,'','2026-11-09 19:08:41.961941',14,90,'VIRAL','Pranay Khairnar','2026-11-09 19:12:05.482849','',NULL),(30,0,1,1,0,1,1,44,82,30,95,59,19,1,5,'','2026-11-09 19:31:00.339448',15,91,'BACTERIAL','Pranay Khairnar','2026-11-09 19:41:38.039061','Bacterial',NULL),(31,1,1,1,1,1,1,44.1,82,30,95,58,20,1,5,'','2026-11-09 19:49:37.429583',16,90,'NORMAL','Pranay Khairnar','2026-11-09 19:51:29.201685','',NULL),(32,1,1,1,1,1,1,45,83,27,96,NULL,18.7,1,3,'','2026-11-09 21:10:12.525383',16,90,'BACTERIAL','Pranay Khairnar','2026-11-09 21:10:46.896164','',NULL);
/*!40000 ALTER TABLE `patients_clinicalassessment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patients_patient`
--

DROP TABLE IF EXISTS `patients_patient`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `patients_patient` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `patient_id` varchar(20) NOT NULL,
  `name` varchar(100) NOT NULL,
  `age` int unsigned NOT NULL,
  `gender` varchar(1) NOT NULL,
  `phone` varchar(15) NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `updated_at` datetime(6) NOT NULL,
  `doctor_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `patient_id` (`patient_id`),
  KEY `patients_patient_doctor_id_1c263247_fk_doctors_doctor_id` (`doctor_id`),
  CONSTRAINT `patients_patient_doctor_id_1c263247_fk_doctors_doctor_id` FOREIGN KEY (`doctor_id`) REFERENCES `doctors_doctor` (`id`),
  CONSTRAINT `patients_patient_chk_1` CHECK ((`age` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patients_patient`
--

LOCK TABLES `patients_patient` WRITE;
/*!40000 ALTER TABLE `patients_patient` DISABLE KEYS */;
INSERT INTO `patients_patient` VALUES (1,'PG-0001-XY-000001','Test Patient',67,'M','9876543210','2026-08-29 14:17:55.742506','2026-08-29 14:17:55.742527',1),(2,'PG-0002-TJ-000001','yash',23,'M','1234567898','2026-09-12 08:40:42.910502','2026-09-12 08:40:42.910529',2),(3,'PG-0003-DT-000001','quickcart',32,'M','7894561231','2026-09-12 10:11:22.831560','2026-09-12 10:11:22.831579',3),(4,'PNEU-000004','testing',45,'F','07894561231','2026-10-29 19:07:01.603095','2026-10-29 19:07:01.603122',NULL),(5,'PG-0002-TJ-000002','Testing',46,'M','7894561231','2026-10-29 19:43:43.796180','2026-10-29 19:43:43.796209',2),(6,'PG-0003-DT-000002','Tejas Pardeshi',25,'M','1234567890','2026-11-03 11:33:31.286660','2026-11-03 11:33:31.286680',3),(7,'PG-0004-PK-000001','Lalit Joshi',35,'M','1234567890','2026-11-03 12:19:56.495867','2026-11-03 12:19:56.495881',4),(8,'PG-0004-PK-000002','Tanmay',30,'M','07894561231','2026-11-03 18:56:40.509294','2026-11-03 18:56:40.509310',4),(9,'PG-0004-PK-000003','jayesh',23,'M','01234567890','2026-11-07 05:25:10.786649','2026-11-07 05:25:10.786665',4),(10,'PG-0004-PK-000004','Darshan',39,'M','1152265852','2026-11-07 17:44:38.978684','2026-11-07 17:44:38.978706',4),(11,'PG-0004-PK-000005','Atharv',45,'M','9121562912','2026-11-07 18:34:40.444382','2026-11-07 18:34:40.444396',4),(12,'PG-0004-PK-000006','xyz',68,'F','914262516','2026-11-07 18:37:06.157146','2026-11-07 18:37:06.157159',4),(13,'PG-0004-PK-000007','igig',70,'F','','2026-11-07 19:21:23.299384','2026-11-07 19:21:23.299400',4),(14,'PG-0004-PK-000008','test',68,'M','9874563210','2026-11-09 18:48:39.576200','2026-11-09 18:48:39.576223',4),(15,'PG-0004-PK-000009','Parth',70,'M','45662529472','2026-11-09 19:30:06.884314','2026-11-09 19:30:06.884340',4),(16,'PG-0004-PK-000010','Female',69,'F','1239875641','2026-11-09 19:48:46.638957','2026-11-09 19:48:46.638972',4);
/*!40000 ALTER TABLE `patients_patient` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `patients_xrayimage`
--

DROP TABLE IF EXISTS `patients_xrayimage`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `patients_xrayimage` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `image` varchar(100) NOT NULL,
  `uploaded_at` datetime(6) NOT NULL,
  `patient_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `patients_xrayimage_patient_id_db8b2a03_fk_patients_patient_id` (`patient_id`),
  CONSTRAINT `patients_xrayimage_patient_id_db8b2a03_fk_patients_patient_id` FOREIGN KEY (`patient_id`) REFERENCES `patients_patient` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `patients_xrayimage`
--

LOCK TABLES `patients_xrayimage` WRITE;
/*!40000 ALTER TABLE `patients_xrayimage` DISABLE KEYS */;
INSERT INTO `patients_xrayimage` VALUES (1,'xray/img_128227736635054270.jpg','2026-09-06 14:13:52.878692',1),(2,'xray/img_62479031673053275.jpg','2026-09-12 10:13:18.348846',3),(3,'xray/img_1025257528384730581.jpg','2026-10-29 17:47:30.224604',2),(4,'xray/img_1015181230713392388.jpg','2026-11-03 11:35:35.533058',6),(5,'xray/img_1015181230713392388_J6GI9Ba.jpg','2026-11-03 18:11:12.350909',7),(6,'xray/img_1049798113657110184.jpg','2026-11-03 18:58:53.749047',8),(7,'xray/img_1011159426506457600.jpg','2026-11-07 18:40:15.658811',12),(8,'xray/img_1067627733181002215.jpg','2026-11-07 19:26:46.292022',13),(9,'xray/img_1021686040379093880.jpg','2026-11-09 18:52:49.261716',14),(10,'xray/img_1021686040379093880_wfm7HLo.jpg','2026-11-09 18:54:48.036229',14),(11,'xray/img_1021686040379093880_r5bx7SB.jpg','2026-11-09 19:08:51.638194',14),(12,'xray/img_1021686040379093880_nfhBKum.jpg','2026-11-09 19:11:13.636545',14),(13,'xray/img_102732725072102150.jpg','2026-11-09 19:31:22.211420',15),(14,'xray/img_102732725072102150_9s1Hog8.jpg','2026-11-09 19:31:30.550069',15),(15,'xray/img_1147462234710145119.jpg','2026-11-09 19:34:03.272868',15),(16,'xray/img_1147462234710145119_Km7A0rM.jpg','2026-11-09 19:36:36.112318',15),(17,'xray/img_1147462234710145119_UyH0afQ.jpg','2026-11-09 19:40:37.941544',15),(18,'xray/img_1200210876182008968.jpg','2026-11-09 19:50:00.971343',16),(19,'xray/img_1192045590291113825.jpg','2026-11-09 19:50:32.245300',16),(20,'xray/img_1176639985200628516.jpg','2026-11-09 20:00:22.260578',16),(21,'xray/img_1163651029222193416.jpg','2026-11-09 21:10:26.114918',16);
/*!40000 ALTER TABLE `patients_xrayimage` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `predictions_clinicalprediction`
--

DROP TABLE IF EXISTS `predictions_clinicalprediction`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `predictions_clinicalprediction` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `severity_score` double NOT NULL,
  `severity_level` varchar(20) NOT NULL,
  `necessary_action` longtext NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `clinical_assessment_id` bigint NOT NULL,
  `patient_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `predictions_clinical_clinical_assessment__b6caf759_fk_patients_` (`clinical_assessment_id`),
  KEY `predictions_clinical_patient_id_4554825f_fk_patients_` (`patient_id`),
  CONSTRAINT `predictions_clinical_clinical_assessment__b6caf759_fk_patients_` FOREIGN KEY (`clinical_assessment_id`) REFERENCES `patients_clinicalassessment` (`id`),
  CONSTRAINT `predictions_clinical_patient_id_4554825f_fk_patients_` FOREIGN KEY (`patient_id`) REFERENCES `patients_patient` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `predictions_clinicalprediction`
--

LOCK TABLES `predictions_clinicalprediction` WRITE;
/*!40000 ALTER TABLE `predictions_clinicalprediction` DISABLE KEYS */;
INSERT INTO `predictions_clinicalprediction` VALUES (1,2.22,'UNASSESSED','Estimated in-hospital mortality probability: 2.22%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-08-29 15:21:21.121865',1,1),(2,32.32,'LOW','Low-risk pathway. Proceed according to the clinical assessment workflow.','2026-09-12 08:53:33.046957',2,2),(3,35.72,'MODERATE','Moderate/high-risk pathway. Proceed with chest X-ray analysis.','2026-09-12 09:22:21.449864',4,2),(4,60.41,'MODERATE','Moderate/high-risk pathway. Proceed with chest X-ray analysis.','2026-09-12 10:12:42.940641',5,3),(5,60.2,'MODERATE','Moderate/high-risk pathway. Proceed with chest X-ray analysis.','2026-10-29 17:44:48.084335',6,2),(6,5.83,'UNASSESSED','Estimated in-hospital mortality probability: 5.83%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-10-29 18:29:27.462582',7,3),(7,7.35,'UNASSESSED','Estimated in-hospital mortality probability: 7.35%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-10-29 19:08:10.278862',8,4),(8,1.7,'UNASSESSED','Estimated in-hospital mortality probability: 1.7%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-10-29 19:27:05.578035',9,4),(9,1.62,'UNASSESSED','Estimated in-hospital mortality probability: 1.62%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-10-29 19:44:34.758725',10,5),(10,3.43,'UNASSESSED','Estimated in-hospital mortality probability: 3.43%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-10-29 19:46:25.082765',11,5),(11,0.67,'UNASSESSED','Estimated in-hospital mortality probability: 0.67%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-11-03 11:34:35.586032',12,6),(12,3.93,'UNASSESSED','Estimated in-hospital mortality probability: 3.93%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-11-03 12:41:08.246474',13,7),(13,0.49,'UNASSESSED','Estimated in-hospital mortality probability: 0.49%. This model estimate is not a validated pneumonia severity score. A clinician must interpret it with the complete clinical assessment. It must not independently determine treatment, discharge, or imaging.','2026-11-03 18:58:02.537994',14,8),(14,0.24,'UNASSESSED','CURB-65 score is below 3. Proceed to the clinical management and follow-up pathway. The doctor may still request chest imaging when clinically indicated.','2026-11-07 05:26:01.115372',15,9),(15,4.08,'UNASSESSED','CURB-65 score is below 3. Proceed to the clinical management and follow-up pathway. The doctor may still request chest imaging when clinically indicated.','2026-11-07 17:46:30.220429',16,10),(16,2.43,'UNASSESSED','CURB-65 score is below 3. Follow the clinical management pathway. The doctor may still request imaging when indicated.','2026-11-07 18:10:38.824095',17,10),(17,2.43,'UNASSESSED','CURB-65 score is below 3. Follow the clinical management pathway. The doctor may still request imaging when indicated.','2026-11-07 18:10:51.427651',18,10),(18,2.44,'UNASSESSED','CURB-65 score is below 3. Follow the clinical management pathway. The doctor may still request imaging when indicated.','2026-11-07 18:12:30.443030',19,10),(19,2.43,'UNASSESSED','CURB-65 score is below 3. Follow the clinical management pathway. The doctor may still request imaging when indicated.','2026-11-07 18:17:24.096127',20,10),(20,3,'UNASSESSED','CURB-65 score is below 3. Follow the clinical management pathway. The doctor may still request imaging when indicated.','2026-11-07 18:35:26.024820',21,11),(21,4.59,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the X-ray assessment pathway for clinician review.','2026-11-07 18:38:51.620798',22,12),(22,9.07,'UNASSESSED','CURB-65 score is below 3. Proceed with clinician-led clinical management. Imaging may still be requested when clinically indicated.','2026-11-07 19:22:20.562206',23,13),(23,4.69,'UNASSESSED','CURB-65 score is below 3. Proceed with clinician-led clinical management. Imaging may still be requested when clinically indicated.','2026-11-07 19:24:04.690851',24,13),(24,5.35,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the chest X-ray review pathway for clinician assessment.','2026-11-07 19:25:39.516995',25,13),(25,7.76,'UNASSESSED','CURB-65 score is below 3. Proceed with clinician-led clinical management. Imaging may still be requested when clinically indicated.','2026-11-09 18:29:51.323004',26,13),(26,9.49,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the chest X-ray review pathway for clinician assessment.','2026-11-09 18:51:52.513548',27,14),(27,7.2,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the chest X-ray review pathway for clinician assessment.','2026-11-09 18:54:31.329980',28,14),(28,10.57,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the chest X-ray review pathway for clinician assessment.','2026-11-09 19:08:42.254808',29,14),(29,10.33,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the chest X-ray review pathway for clinician assessment.','2026-11-09 19:31:01.118546',30,15),(30,4.67,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the chest X-ray review pathway for clinician assessment.','2026-11-09 19:49:38.246905',31,16),(31,6.96,'UNASSESSED','CURB-65 score is 3 or above. Proceed to the chest X-ray review pathway for clinician assessment.','2026-11-09 21:10:13.399562',32,16);
/*!40000 ALTER TABLE `predictions_clinicalprediction` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `predictions_finalprediction`
--

DROP TABLE IF EXISTS `predictions_finalprediction`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `predictions_finalprediction` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `risk_level` varchar(20) NOT NULL,
  `pneumonia_status` varchar(20) NOT NULL,
  `recommendation` longtext NOT NULL,
  `created_at` datetime(6) NOT NULL,
  `clinical_prediction_id` bigint NOT NULL,
  `patient_id` bigint NOT NULL,
  `xray_prediction_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `predictions_finalpre_clinical_prediction__1b2993d0_fk_predictio` (`clinical_prediction_id`),
  KEY `predictions_finalpre_patient_id_e3d783a3_fk_patients_` (`patient_id`),
  KEY `predictions_finalpre_xray_prediction_id_30547056_fk_predictio` (`xray_prediction_id`),
  CONSTRAINT `predictions_finalpre_clinical_prediction__1b2993d0_fk_predictio` FOREIGN KEY (`clinical_prediction_id`) REFERENCES `predictions_clinicalprediction` (`id`),
  CONSTRAINT `predictions_finalpre_patient_id_e3d783a3_fk_patients_` FOREIGN KEY (`patient_id`) REFERENCES `patients_patient` (`id`),
  CONSTRAINT `predictions_finalpre_xray_prediction_id_30547056_fk_predictio` FOREIGN KEY (`xray_prediction_id`) REFERENCES `predictions_xrayprediction` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `predictions_finalprediction`
--

LOCK TABLES `predictions_finalprediction` WRITE;
/*!40000 ALTER TABLE `predictions_finalprediction` DISABLE KEYS */;
/*!40000 ALTER TABLE `predictions_finalprediction` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `predictions_xrayprediction`
--

DROP TABLE IF EXISTS `predictions_xrayprediction`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `predictions_xrayprediction` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `predicted_class` varchar(20) NOT NULL,
  `confidence` double NOT NULL,
  `normal_probability` double DEFAULT NULL,
  `bacterial_probability` double DEFAULT NULL,
  `viral_probability` double DEFAULT NULL,
  `heatmap` varchar(100) DEFAULT NULL,
  `created_at` datetime(6) NOT NULL,
  `patient_id` bigint NOT NULL,
  `xray_image_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `predictions_xraypred_patient_id_dda46fef_fk_patients_` (`patient_id`),
  KEY `predictions_xraypred_xray_image_id_406ad976_fk_patients_` (`xray_image_id`),
  CONSTRAINT `predictions_xraypred_patient_id_dda46fef_fk_patients_` FOREIGN KEY (`patient_id`) REFERENCES `patients_patient` (`id`),
  CONSTRAINT `predictions_xraypred_xray_image_id_406ad976_fk_patients_` FOREIGN KEY (`xray_image_id`) REFERENCES `patients_xrayimage` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `predictions_xrayprediction`
--

LOCK TABLES `predictions_xrayprediction` WRITE;
/*!40000 ALTER TABLE `predictions_xrayprediction` DISABLE KEYS */;
INSERT INTO `predictions_xrayprediction` VALUES (1,'NORMAL',38.91,38.91,35.63,25.46,'','2026-09-06 14:15:35.089372',1,1),(2,'NORMAL',67.85,67.85,22.55,9.59,'','2026-09-12 10:13:18.685712',3,2),(3,'BACTERIAL',67.65,2.42,67.65,29.93,'','2026-10-29 17:47:30.521748',2,3),(4,'BACTERIAL',74.57,1.04,74.57,24.39,'','2026-11-03 11:35:36.077344',6,4),(5,'BACTERIAL',74.57,1.04,74.57,24.39,'','2026-11-03 18:11:13.087158',7,5),(6,'BACTERIAL',58.56,4.84,58.56,36.6,'','2026-11-03 18:58:54.506813',8,6),(7,'VIRAL',49.24,12.97,37.79,49.24,'','2026-11-07 18:40:16.229370',12,7),(8,'BACTERIAL',66.58,2.21,66.58,31.22,'','2026-11-07 19:26:46.725699',13,8),(9,'VIRAL',51.43,5.77,42.8,51.43,'','2026-11-09 18:52:49.902813',14,9),(10,'VIRAL',51.43,5.77,42.8,51.43,'','2026-11-09 18:54:48.408374',14,10),(11,'VIRAL',51.43,5.77,42.8,51.43,'','2026-11-09 19:08:51.999778',14,11),(12,'VIRAL',51.43,5.77,42.8,51.43,'','2026-11-09 19:11:14.039652',14,12),(13,'BACTERIAL',39.05,30.19,39.05,30.76,'heatmaps/xray_17_gradcam.png','2026-11-09 19:40:38.504656',15,17),(14,'BACTERIAL',42.04,21.71,42.04,36.25,'heatmaps/xray_18_gradcam.png','2026-11-09 19:50:01.520199',16,18),(15,'NORMAL',55.91,55.91,30.47,13.61,'heatmaps/xray_19_gradcam.png','2026-11-09 19:50:32.695360',16,19),(16,'BACTERIAL',70.83,1.47,70.83,27.7,'heatmaps/xray_20_gradcam.png','2026-11-09 20:00:22.824648',16,20),(17,'BACTERIAL',72.69,1.31,72.69,26,'heatmaps/xray_21_gradcam.png','2026-11-09 21:10:26.643743',16,21);
/*!40000 ALTER TABLE `predictions_xrayprediction` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-10 15:24:20
