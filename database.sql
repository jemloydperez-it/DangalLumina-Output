-- ============================================================
-- DangalLumina: Academic Honors Evaluator
-- Developer: Jemloyd Perez (BSIT 3B)
-- Database schema and sample data
-- Target: MySQL 8.0+ / MariaDB 10.2+ (phpMyAdmin)
-- ============================================================

-- Drop in reverse dependency order so re-importing never fails
SET FOREIGN_KEY_CHECKS = 0;
DROP VIEW IF EXISTS v_student_gwa;