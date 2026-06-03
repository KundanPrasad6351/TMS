INSERT INTO roles (name) VALUES ('ADMIN'), ('CUSTOMER');

INSERT INTO users (full_name, username, date_of_birth, gender, email, password_hash, phone)
VALUES
('Aegis Admin', 'admin', '1990-01-01', 'OTHER', 'admin@aegisbank.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91-9000000000'),
('Demo Customer', 'customer', '1995-01-01', 'OTHER', 'customer@aegisbank.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91-9000000001');

INSERT INTO user_roles (user_id, role_id)
VALUES (1, 1), (1, 2), (2, 2);

INSERT INTO accounts (account_number, account_name, account_type, transaction_pin_hash, status, balance, user_id)
VALUES
('AEGIS0000000001', 'Primary Admin Account', 'SAVINGS', '$2a$10$bB1vDbThEfd6mHJk5Ula..xY6uFLmqhA6wjNlvbyLz9bY5x4r5nle', 'ACTIVE', 500000.0000, 1),
('AEGIS0000000002', 'Primary Savings', 'SAVINGS', '$2a$10$bB1vDbThEfd6mHJk5Ula..xY6uFLmqhA6wjNlvbyLz9bY5x4r5nle', 'ACTIVE', 100000.0000, 2);

INSERT INTO transactions (reference, transaction_type, status, amount, description, destination_account_id)
VALUES ('TXN-DEMO-SEED-001', 'DEPOSIT', 'SUCCESS', 100000.0000, 'Opening balance', 2);
