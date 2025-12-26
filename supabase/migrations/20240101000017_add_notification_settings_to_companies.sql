-- Add notification settings to companies table
-- This allows configuring how the company receives notifications

ALTER TABLE companies
ADD COLUMN notification_email TEXT,
ADD COLUMN notification_phone TEXT,
ADD COLUMN payment_notifications_enabled BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN email_notifications_enabled BOOLEAN NOT NULL DEFAULT true;

-- Add comments
COMMENT ON COLUMN companies.notification_email IS 'Email para receber notificações administrativas';
COMMENT ON COLUMN companies.notification_phone IS 'Telefone/WhatsApp para receber notificações';
COMMENT ON COLUMN companies.payment_notifications_enabled IS 'Se a empresa quer receber notificações de pagamentos';
COMMENT ON COLUMN companies.email_notifications_enabled IS 'Se a empresa quer receber notificações por email';

