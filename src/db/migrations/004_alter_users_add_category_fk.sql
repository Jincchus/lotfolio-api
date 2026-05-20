ALTER TABLE users
  ADD CONSTRAINT users_default_category_id_fkey
  FOREIGN KEY (default_category_id) REFERENCES categories(id) ON DELETE SET NULL;
