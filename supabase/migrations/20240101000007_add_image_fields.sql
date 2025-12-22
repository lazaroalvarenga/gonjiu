-- Migration: Add image fields to profiles and companies
-- Adds avatar_url to profiles and logo_url to companies

-- Add avatar_url to profiles table
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- Add logo_url to companies table
ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS logo_url TEXT;

-- Add comments for documentation
COMMENT ON COLUMN profiles.avatar_url IS 'URL of the user profile avatar image';
COMMENT ON COLUMN companies.logo_url IS 'URL of the company logo image';

