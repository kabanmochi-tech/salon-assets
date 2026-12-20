-- Add index on rate_limits(reset_at) for periodic expired-row cleanup.
create index if not exists rate_limits_reset_at_idx on rate_limits (reset_at);
insert or ignore into schema_migrations (name, applied_at)
values ('0002_rate_limits_index.sql', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
