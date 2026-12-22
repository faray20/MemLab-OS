-- MemLab database schema (MySQL 8)
-- users 1 ──< traces 1 ──< simulation_runs >── 1 users

CREATE TABLE IF NOT EXISTS users (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Inputs a user saved to run again later (e.g. an uploaded reference string)
CREATE TABLE IF NOT EXISTS traces (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT          NOT NULL,
    name       VARCHAR(100) NOT NULL,
    category   ENUM('allocation', 'paging', 'replacement') NOT NULL,
    input      JSON         NOT NULL,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_traces_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_traces_user (user_id, created_at)
);

-- Every simulation a user runs, with the result returned by the C++ core
CREATE TABLE IF NOT EXISTS simulation_runs (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT         NOT NULL,
    trace_id   INT         NULL,
    category   ENUM('allocation', 'paging', 'replacement') NOT NULL,
    algorithm  VARCHAR(20) NOT NULL,
    input      JSON        NOT NULL,
    result     JSON        NOT NULL,
    created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_runs_user FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_runs_trace FOREIGN KEY (trace_id)
        REFERENCES traces (id) ON DELETE SET NULL,
    INDEX idx_runs_user (user_id, created_at)
);
