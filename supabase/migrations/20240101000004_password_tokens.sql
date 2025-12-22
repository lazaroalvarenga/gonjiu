-- Password reset/setup tokens table
-- Stores secure tokens for password recovery and initial password setup
CREATE TABLE password_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('recovery', 'setup')),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast token lookups
CREATE INDEX idx_password_tokens_token ON password_tokens(token);
CREATE INDEX idx_password_tokens_user_id ON password_tokens(user_id);
CREATE INDEX idx_password_tokens_expires_at ON password_tokens(expires_at);

-- Clean up expired tokens (can be run periodically)
-- DELETE FROM password_tokens WHERE expires_at < NOW();

