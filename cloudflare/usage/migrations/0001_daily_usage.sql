CREATE TABLE IF NOT EXISTS daily_usage (
  day TEXT NOT NULL,
  event TEXT NOT NULL,
  item TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, event, item)
);
