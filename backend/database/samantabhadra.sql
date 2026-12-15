-- Vihara Samantabhadra Palembang | MySQL Community Edition 8.0
-- Impor ke database kosong. Tabel kritik dan saran disertakan tanpa isi.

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
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `albums` (
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date` date NOT NULL,
  `image` varchar(2048) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `drive_folder` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sample` tinyint(1) NOT NULL,
  PRIMARY KEY (`slug`),
  KEY `albums_date_index` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `celebrations` (
  `slug` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `date` date NOT NULL,
  `time` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image` varchar(2048) COLLATE utf8mb4_unicode_ci NOT NULL,
  `observance` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `meaning` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `preparations` json NOT NULL,
  `activities` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `sample` tinyint(1) NOT NULL,
  `uposatha` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`slug`),
  KEY `celebrations_date_index` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `feedback` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `topic` varchar(12) COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_slug` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `event_title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `feedback_topic_id_index` (`topic`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `profiles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `intro` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `history` text COLLATE utf8mb4_unicode_ci,
  `established` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `drive_folder` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subtitle` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Tempat umat Buddha di Palembang beribadah, belajar Dharma, dan menumbuhkan cinta kasih sejak 2004.',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email_verified_at` timestamp NULL DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;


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

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES (1,'0001_01_01_000000_create_users_table',1),(2,'0001_01_01_000001_create_cache_table',1),(3,'0001_01_01_000002_create_jobs_table',1),(4,'2026_12_01_000000_create_vihara_tables',1),(5,'2026_12_02_000000_add_uposatha_to_celebrations',1),(6,'2026_12_14_013551_add_subtitle_to_profiles_table',1),(7,'2026_12_14_230011_create_feedback_table',2);

INSERT INTO `profiles` (`id`, `name`, `intro`, `history`, `established`, `address`, `drive_folder`, `subtitle`) VALUES (1,'Vihara Samantabhadra','Vihara Samantabhadra berawal dari cita-cita Suhu Jayabhumi. Melihat perkembangan agama Buddha di Kota Palembang, beliau ingin mendirikan vihara baru agar umat memiliki tempat untuk beribadah dan belajar Dharma bersama.','Vihara ini bermula dari tiga rumah toko (ruko). Bapak Johan Winarta, salah satu investor vihara, menyumbangkan ruko pertama. Umat bergotong royong memperoleh dua ruko lainnya melalui sistem arisan.','16 April 2004','Palembang, Sumatera Selatan',NULL,'Tempat umat Buddha di Palembang beribadah, belajar Dharma, dan menumbuhkan cinta kasih sejak 2004.');

INSERT INTO `celebrations` (`slug`, `title`, `date`, `time`, `image`, `observance`, `meaning`, `preparations`, `activities`, `sample`, `uposatha`) VALUES ('asadha-2027','Hari Asadha','2027-07-18',NULL,'/images/asadha.webp','Purnama bulan Asadha, umumnya pada bulan Juli.','Asadha mengenang pembabaran Dharma pertama oleh Buddha kepada lima pertapa di Taman Rusa Isipatana. Ajaran tentang Empat Kebenaran Mulia mengajak kita memahami penderitaan, sebabnya, kemungkinan berakhirnya, dan jalan menuju akhir penderitaan.','[\"Membaca pengantar tentang khotbah pertama Buddha dan menyiapkan pertanyaan untuk diskusi.\", \"Menyiapkan tempat duduk serta teks bacaan bagi peserta puja bakti.\"]','Umat membaca kembali khotbah pertama Buddha, menyimak penjelasan Dharma, dan membahas penerapan Jalan Mulia Berunsur Delapan dalam keseharian.',1,0),('imlek-2027','Tahun Baru Imlek','2027-02-06',NULL,'/images/imlek.webp','Hari pertama bulan pertama dalam kalender Tionghoa.','Imlek menandai awal tahun dalam penanggalan Tionghoa. Keluarga berkumpul untuk menghormati orang tua dan leluhur, mengucap syukur, serta memperbarui harapan. Bagi umat Buddha yang merayakannya, tahun baru juga menjadi kesempatan untuk berdamai dan memperkuat tekad berbuat baik.','[\"Bergotong royong membersihkan ruang puja, halaman, dan perlengkapan altar sebelum malam tahun baru.\", \"Memasang lampion merah dan menata bunga serta buah segar sebagai persembahan.\", \"Menyiapkan paket berbagi untuk keluarga yang membutuhkan dan membagi tugas penyambutan umat.\", \"Pada malam Imlek, berkumpul bersama keluarga untuk makan malam dan saling memaafkan.\"]','Umat mengikuti puja bakti dan berdoa untuk kesejahteraan semua makhluk. Setelah itu, keluarga memberi salam tahun baru, menyampaikan harapan baik kepada para sesepuh, dan berbagi dana.',1,0),('kathina-2027','Persembahan Kathina','2027-11-07',NULL,'/images/kathina.webp','Dalam kurun satu bulan setelah berakhirnya masa vassa. Hari pelaksanaan ditentukan bersama Sangha.','Kathina adalah kesempatan bagi umat untuk mempersembahkan kain jubah kepada Sangha setelah masa vassa. Umat berlatih memberi dengan tulus dan bersama-sama mendukung kehidupan para bhikkhu.','[\"Berkoordinasi dengan Sangha mengenai waktu upacara dan kebutuhan yang sesuai.\", \"Mengumpulkan dana serta menyiapkan kain jubah dan perlengkapan persembahan.\"]','Sesudah puja bakti, umat mempersembahkan kain jubah kepada Sangha, mendengarkan uraian Dharma tentang kemurahan hati, lalu melimpahkan jasa kebajikan.',1,0),('uposatha','Kebaktian Uposatha','2004-04-16',NULL,'/images/pelita.webp','Kebaktian Uposatha di Vihara Samantabhadra berlangsung setiap bulan baru (Cue It) dan bulan purnama (Cap Go), pada hari pertama dan kelima belas dalam penanggalan Imlek.','Uposatha memberi umat kesempatan untuk meninjau kembali pikiran, ucapan, dan perbuatan. Pada hari suci ini, umat memperbarui tekad untuk menjaga sila dan melatih perhatian dalam kehidupan sehari-hari.','[\"Meluangkan waktu untuk merenungkan perilaku sejak kebaktian sebelumnya.\", \"Mengenakan pakaian sopan dan tiba lebih awal agar dapat memasuki ruang puja dengan tenang.\", \"Menyiapkan buku puja bakti dan menonaktifkan suara ponsel.\"]','Umat berkumpul untuk mengikuti kebaktian. Latihan pada hari Uposatha dapat mencakup pembacaan doa, meditasi, dan pendalaman Dharma. Sebagian umat juga memilih menjalankan delapan sila.',0,1),('waisak-2027','Hari Raya Waisak','2027-05-20',NULL,'/images/waisak.webp','Purnama bulan Waisak, biasanya pada bulan Mei atau Juni.','Trisuci Waisak memperingati kelahiran Pangeran Siddhartha, pencapaian penerangan sempurna, dan parinibbana Buddha Gotama. Ketiga peristiwa ini mengajak umat merenungkan perubahan hidup serta melatih kebijaksanaan dan welas asih.','[\"Menata altar dengan bunga, air, dan pelita serta menyiapkan ruang meditasi.\", \"Mengadakan kegiatan bakti sosial dan mengumpulkan dana untuk sesama.\", \"Berlatih menjaga sila dan menyediakan waktu untuk meditasi menjelang purnama.\"]','Umat mengikuti puja bakti, mendengarkan uraian Dharma, dan bermeditasi bersama. Pradaksina dilakukan dengan berjalan mengelilingi objek penghormatan dengan penuh kesadaran.',1,0);

INSERT INTO `albums` (`slug`, `title`, `date`, `image`, `description`, `drive_folder`, `sample`) VALUES ('asadha-2026','Puja Bakti Asadha','2026-07-29','/images/asadha.webp','Pembacaan khotbah pertama Buddha dan perenungan bersama di ruang puja.',NULL,1),('imlek-2026','Sambut Imlek','2026-02-17','/images/imlek.webp','Lampion merah menghiasi halaman untuk menyambut tahun baru bersama keluarga.',NULL,1),('kathina-2026','Dana Kathina','2026-11-08','/images/kathina.webp','Persiapan kain jubah dan bunga untuk persembahan kepada Sangha.',NULL,1),('meditasi-2026','Meditasi Bersama','2026-09-13','/images/teratai.webp','Latihan menyadari napas dan mengembangkan cinta kasih dalam keheningan.',NULL,1),('uposatha-2026','Kebaktian Uposatha','2026-03-03','/images/pelita.webp','Pelita di ruang puja saat kebaktian Cap Go.',NULL,1),('waisak-2026','Trisuci Waisak','2026-05-31','/images/waisak.webp','Penghormatan kepada Buddha dengan persembahan bunga dan meditasi.',NULL,1);
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

