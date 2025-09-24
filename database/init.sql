-- Create persons table
CREATE TABLE IF NOT EXISTS persons (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert initial data
INSERT INTO persons (id, first_name, last_name) VALUES
(1, 'Mickey', 'Mouse'),
(2, 'Donald', 'Duck'),
(3, 'Minnie', 'Mouse'),
(4, 'Daisy', 'Duck'),
(5, 'Pluto', 'Dog'),
(6, 'Chip', 'Chipmuck'),
(7, 'Dale', 'Chipmuck'),
(8, 'Olive', 'Oil'),
(9, 'Bruce', 'Wayne'),
(10, 'Peter', 'Parker'),
(11, 'Clark', 'Kent'),
(12, 'Loise', 'Lane'),
(13, 'Luke', 'Skywalker')
ON CONFLICT (id) DO NOTHING;

-- Reset sequence to continue from the highest ID
SELECT setval('persons_id_seq', (SELECT MAX(id) FROM persons));

-- Create indexes for important fields
-- Index for first_name (used in LIKE queries)
CREATE INDEX IF NOT EXISTS idx_persons_first_name ON persons(first_name);

-- Index for last_name (used in LIKE queries)
CREATE INDEX IF NOT EXISTS idx_persons_last_name ON persons(last_name);

-- Index for created_at (important for temporal queries and ordering)
CREATE INDEX IF NOT EXISTS idx_persons_created_at ON persons(created_at);

-- Composite index for combined first_name and last_name searches
CREATE INDEX IF NOT EXISTS idx_persons_name_composite ON persons(first_name, last_name);

-- Index for case-insensitive searches on first_name
CREATE INDEX IF NOT EXISTS idx_persons_first_name_lower ON persons(LOWER(first_name));

-- Index for case-insensitive searches on last_name
CREATE INDEX IF NOT EXISTS idx_persons_last_name_lower ON persons(LOWER(last_name));
