UPDATE users
SET password_hash = '$2a$10$CIyPKBseAyE/0BG8.0bINuqVLIbs.ThMMivKzYT.z6d9tzAZMkofG'
WHERE email IN ('admin@aegisbank.com', 'customer@aegisbank.com');
