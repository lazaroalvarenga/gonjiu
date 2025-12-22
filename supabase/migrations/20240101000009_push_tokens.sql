-- Push tokens table for storing Expo push tokens
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  device_type TEXT, -- 'ios', 'android', 'web'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_used_at TIMESTAMPTZ
);

-- Indexes
CREATE INDEX idx_push_tokens_profile_id ON push_tokens(profile_id);
CREATE INDEX idx_push_tokens_token ON push_tokens(token);

-- Enable RLS
ALTER TABLE push_tokens ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own push tokens"
  ON push_tokens FOR SELECT
  USING (profile_id = auth.uid());

CREATE POLICY "Users can insert their own push tokens"
  ON push_tokens FOR INSERT
  WITH CHECK (profile_id = auth.uid());

CREATE POLICY "Users can update their own push tokens"
  ON push_tokens FOR UPDATE
  USING (profile_id = auth.uid());

CREATE POLICY "Users can delete their own push tokens"
  ON push_tokens FOR DELETE
  USING (profile_id = auth.uid());

-- Trigger to update updated_at
CREATE TRIGGER update_push_tokens_updated_at
  BEFORE UPDATE ON push_tokens
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE push_tokens IS 'Stores Expo push tokens for push notifications (FCM for Android, APNs for iOS)';

