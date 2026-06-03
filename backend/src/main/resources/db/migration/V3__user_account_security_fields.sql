ALTER TABLE users
    ADD COLUMN username VARCHAR(80) NULL AFTER full_name,
    ADD COLUMN date_of_birth DATE NULL AFTER username,
    ADD COLUMN gender VARCHAR(20) NULL AFTER date_of_birth;

UPDATE users SET username = LOWER(SUBSTRING_INDEX(email, '@', 1)) WHERE username IS NULL;
ALTER TABLE users MODIFY username VARCHAR(80) NOT NULL;
ALTER TABLE users ADD CONSTRAINT uq_users_username UNIQUE (username);
ALTER TABLE users ADD CONSTRAINT uq_users_phone UNIQUE (phone);

ALTER TABLE accounts
    ADD COLUMN account_name VARCHAR(100) NULL AFTER account_number,
    ADD COLUMN transaction_pin_hash VARCHAR(255) NULL AFTER account_type;

UPDATE accounts
SET account_name = CONCAT(account_type, ' Account'),
    transaction_pin_hash = '$2a$10$bB1vDbThEfd6mHJk5Ula..xY6uFLmqhA6wjNlvbyLz9bY5x4r5nle'
WHERE transaction_pin_hash IS NULL;

ALTER TABLE accounts MODIFY account_name VARCHAR(100) NOT NULL;
ALTER TABLE accounts MODIFY transaction_pin_hash VARCHAR(255) NOT NULL;
