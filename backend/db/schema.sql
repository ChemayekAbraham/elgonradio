-- SQL Schema for Elgon Radio Kapchorwa

CREATE TABLE IF NOT EXISTS programmes (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    host_name VARCHAR(255),
    time_slot VARCHAR(100) NOT NULL,
    summary TEXT,
    image_url VARCHAR(255),
    details TEXT,
    category VARCHAR(50) NOT NULL -- 'daily', 'news', 'special'
);

CREATE TABLE IF NOT EXISTS team (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    image_url VARCHAR(255),
    bio TEXT
);

CREATE TABLE IF NOT EXISTS news (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) DEFAULT 'Elgon News Desk',
    published_date VARCHAR(100),
    image_url VARCHAR(255),
    summary TEXT,
    details TEXT
);
ALTER TABLE news ADD COLUMN IF NOT EXISTS author VARCHAR(255) DEFAULT 'Elgon News Desk';

CREATE TABLE IF NOT EXISTS gossip (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    published_time VARCHAR(100),
    image_url VARCHAR(255),
    details TEXT
);

CREATE TABLE IF NOT EXISTS mixes (
    id SERIAL PRIMARY KEY,
    dj_name VARCHAR(100) NOT NULL,
    dj_id VARCHAR(50) NOT NULL,
    mix_title VARCHAR(255) NOT NULL,
    image_url VARCHAR(255),
    file_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS testimonials (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(255),
    quote TEXT NOT NULL,
    photo VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    event_date VARCHAR(100) NOT NULL,
    venue VARCHAR(255) NOT NULL,
    image_url VARCHAR(255),
    summary TEXT,
    ticket_price VARCHAR(100),
    details TEXT,
    category VARCHAR(50) DEFAULT 'upcoming'
);

CREATE TABLE IF NOT EXISTS music_submissions (
    id SERIAL PRIMARY KEY,
    artist_name VARCHAR(255) NOT NULL,
    song_title VARCHAR(255) NOT NULL,
    genre VARCHAR(100),
    song_url TEXT NOT NULL,
    phone VARCHAR(50),
    email VARCHAR(255) NOT NULL,
    social_handle VARCHAR(100),
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscribers (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS staff_accounts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- bcrypt hash, never plain text
    role VARCHAR(255) DEFAULT 'Presenter', -- job title shown in the UI
    access_level VARCHAR(20) NOT NULL DEFAULT 'staff', -- 'staff' or 'admin' (controls permissions)
    status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected', 'suspended'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


