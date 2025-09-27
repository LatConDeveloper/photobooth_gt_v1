-- PhotoBooth Database Schema for Supabase
-- Run this SQL in your Supabase SQL Editor

-- Create photos table (compatible with existing structure)
CREATE TABLE IF NOT EXISTS public.photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER NOT NULL DEFAULT 0,
    mime_type VARCHAR(100) NOT NULL,
    layout_id VARCHAR(100),
    session_id UUID,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create photo_links table for digital distribution
CREATE TABLE IF NOT EXISTS public.photo_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    uuid VARCHAR(255) UNIQUE NOT NULL, -- Public UUID for sharing
    photo_ids UUID[] NOT NULL, -- Array of photo IDs in this collection
    session_id UUID,
    layout_id VARCHAR(100),
    recipient_email VARCHAR(255),
    recipient_phone VARCHAR(20),
    delivery_method VARCHAR(20) NOT NULL CHECK (delivery_method IN ('email', 'sms', 'both')),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'expired')),
    expires_at TIMESTAMP WITH TIME ZONE,
    access_count INTEGER DEFAULT 0,
    max_access_count INTEGER DEFAULT 10, -- Limit downloads
    sent_at TIMESTAMP WITH TIME ZONE,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create notification_logs table for tracking email/SMS delivery
CREATE TABLE IF NOT EXISTS public.notification_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    photo_link_id UUID REFERENCES public.photo_links(id) ON DELETE CASCADE,
    delivery_method VARCHAR(20) NOT NULL CHECK (delivery_method IN ('email', 'sms')),
    recipient VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),
    provider_id VARCHAR(255), -- SES Message ID or Twilio SID
    provider_response JSONB,
    error_message TEXT,
    sent_at TIMESTAMP WITH TIME ZONE,
    delivered_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create layouts table
CREATE TABLE IF NOT EXISTS public.layouts (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    shots INTEGER NOT NULL DEFAULT 1,
    description TEXT,
    thumbnail_url VARCHAR(500),
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create products table
CREATE TABLE IF NOT EXISTS public.products (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    description TEXT,
    category VARCHAR(50) NOT NULL CHECK (category IN ('digital', 'print', 'bundle')),
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    display_order INTEGER NOT NULL DEFAULT 0,
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create payments table
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    payment_method VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
    transaction_id VARCHAR(255),
    provider_data JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Create configurations table
CREATE TABLE IF NOT EXISTS public.configurations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    config_data JSONB NOT NULL,
    version INTEGER NOT NULL DEFAULT 1,
    created_by VARCHAR(100) NOT NULL DEFAULT 'system',
    is_active BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create configuration_history table
CREATE TABLE IF NOT EXISTS public.configuration_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    changes JSONB NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN ('update', 'reset')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create sessions table for tracking photo booth sessions
CREATE TABLE IF NOT EXISTS public.sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_token VARCHAR(255) UNIQUE NOT NULL,
    photos TEXT[] DEFAULT ARRAY[]::TEXT[],
    layout_id VARCHAR(100),
    total_amount DECIMAL(10,2) DEFAULT 0.00,
    payment_status VARCHAR(50) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'cancelled')),
    payment_method VARCHAR(50),
    transaction_id VARCHAR(255),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_photos_session_id ON public.photos(session_id);
CREATE INDEX IF NOT EXISTS idx_photos_created_at ON public.photos(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_photos_layout_id ON public.photos(layout_id);

CREATE INDEX IF NOT EXISTS idx_photo_links_uuid ON public.photo_links(uuid);
CREATE INDEX IF NOT EXISTS idx_photo_links_session_id ON public.photo_links(session_id);
CREATE INDEX IF NOT EXISTS idx_photo_links_status ON public.photo_links(status);
CREATE INDEX IF NOT EXISTS idx_photo_links_expires_at ON public.photo_links(expires_at);
CREATE INDEX IF NOT EXISTS idx_photo_links_email ON public.photo_links(recipient_email);
CREATE INDEX IF NOT EXISTS idx_photo_links_phone ON public.photo_links(recipient_phone);

CREATE INDEX IF NOT EXISTS idx_notification_logs_photo_link_id ON public.notification_logs(photo_link_id);
CREATE INDEX IF NOT EXISTS idx_notification_logs_status ON public.notification_logs(status);
CREATE INDEX IF NOT EXISTS idx_notification_logs_delivery_method ON public.notification_logs(delivery_method);
CREATE INDEX IF NOT EXISTS idx_notification_logs_created_at ON public.notification_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_layouts_enabled ON public.layouts(is_enabled) WHERE is_enabled = true;
CREATE INDEX IF NOT EXISTS idx_layouts_display_order ON public.layouts(display_order);

CREATE INDEX IF NOT EXISTS idx_products_enabled ON public.products(is_enabled) WHERE is_enabled = true;
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_display_order ON public.products(display_order);

CREATE INDEX IF NOT EXISTS idx_payments_session_id ON public.payments(session_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON public.payments(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON public.payments(transaction_id);

CREATE INDEX IF NOT EXISTS idx_configurations_active ON public.configurations(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_configurations_version ON public.configurations(version DESC);

CREATE INDEX IF NOT EXISTS idx_config_history_timestamp ON public.configuration_history(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_config_history_user ON public.configuration_history(user_name);

CREATE INDEX IF NOT EXISTS idx_sessions_token ON public.sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON public.sessions(payment_status);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON public.sessions(created_at DESC);

-- Create RLS (Row Level Security) policies
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.layouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuration_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

-- Allow service role to do everything
CREATE POLICY "Service role can do everything on photos" ON public.photos
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on photo_links" ON public.photo_links
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on notification_logs" ON public.notification_logs
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on layouts" ON public.layouts
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on products" ON public.products
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on payments" ON public.payments
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on configurations" ON public.configurations
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on configuration_history" ON public.configuration_history
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can do everything on sessions" ON public.sessions
    FOR ALL USING (auth.role() = 'service_role');

-- Allow anon users to read certain data (for frontend)
CREATE POLICY "Allow anon to read active configurations" ON public.configurations
    FOR SELECT USING (auth.role() = 'anon' AND is_active = true);

CREATE POLICY "Allow anon to read enabled layouts" ON public.layouts
    FOR SELECT USING (auth.role() = 'anon' AND is_enabled = true);

CREATE POLICY "Allow anon to read enabled products" ON public.products
    FOR SELECT USING (auth.role() = 'anon' AND is_enabled = true);

-- Allow public access to photo links by UUID (for shared links)
CREATE POLICY "Allow public access to photo links by UUID" ON public.photo_links
    FOR SELECT USING (true); -- Anyone can read, but need UUID to find specific link

-- Storage buckets (run these commands in the Supabase Dashboard -> Storage)
-- Create bucket: photo-booth-images (public)
-- Create bucket: layout-templates (public)  
-- Create bucket: configuration-backups (private)

-- Storage policies (these might need to be set via the Supabase Dashboard)
-- For photo-booth-images bucket:
-- Policy: "Allow service role full access"
-- Target roles: service_role
-- Allowed operations: SELECT, INSERT, UPDATE, DELETE

-- Policy: "Allow public read access to photos"
-- Target roles: anon, authenticated
-- Allowed operations: SELECT

-- Initial default configuration (optional)
INSERT INTO public.configurations (config_data, version, created_by, is_active) VALUES (
    '{
        "attract": {
            "videoUrl": "",
            "text": "Tap to Start",
            "timeoutS": 45
        },
        "layout": {
            "enabledIds": ["strip3", "strip4"],
            "defaultId": "strip3",
            "priceMap": {
                "strip3": 5.0,
                "strip4": 6.0
            }
        },
        "capture": {
            "countdownS": 3,
            "maxRetakes": 1
        },
        "payment": {
            "flow": "post",
            "simulationAmount": 0.01,
            "enabledMethods": ["card", "square", "stripe", "apple_pay", "google_pay"],
            "squareConfig": {
                "applicationId": "",
                "locationId": ""
            },
            "stripeConfig": {
                "publicKey": ""
            }
        },
        "admin": {
            "pinCode": "1234",
            "sessionTimeoutMinutes": 30
        }
    }',
    1,
    'system',
    true
) ON CONFLICT DO NOTHING;

-- Insert default layouts
INSERT INTO public.layouts (id, name, price, shots, description, is_enabled, display_order) VALUES 
    ('strip3', '3-photo strip', 5.00, 3, 'Classic 3-photo strip layout', true, 1),
    ('strip4', '4-photo strip', 6.00, 4, 'Extended 4-photo strip layout', true, 2),
    ('square', 'Square Layout', 4.00, 1, 'Single square photo', true, 3),
    ('postcard', 'Postcard Layout', 7.00, 2, 'Postcard style with 2 photos', true, 4)
ON CONFLICT (id) DO NOTHING;

-- Insert default products
INSERT INTO public.products (id, name, price, description, category, is_enabled, display_order) VALUES 
    ('digital', 'Digital Photos', 0.00, 'Digital copies sent to email', 'digital', true, 1),
    ('print', 'Physical Prints', 5.00, 'High-quality printed photos', 'print', true, 2),
    ('digital_print_combo', 'Digital + Print Bundle', 7.00, 'Both digital and physical copies', 'bundle', true, 3),
    ('premium_print', 'Premium Prints', 8.00, 'Premium quality with matte finish', 'print', true, 4)
ON CONFLICT (id) DO NOTHING;

-- Create a function to automatically deactivate old configs when inserting a new active one
CREATE OR REPLACE FUNCTION deactivate_old_configs()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_active = true THEN
        UPDATE public.configurations 
        SET is_active = false 
        WHERE id != NEW.id AND is_active = true;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for the function
DROP TRIGGER IF EXISTS trigger_deactivate_old_configs ON public.configurations;
CREATE TRIGGER trigger_deactivate_old_configs
    BEFORE INSERT OR UPDATE ON public.configurations
    FOR EACH ROW
    EXECUTE FUNCTION deactivate_old_configs();

-- Create a view for getting current configuration easily
CREATE OR REPLACE VIEW public.current_configuration AS
SELECT * FROM public.configurations 
WHERE is_active = true 
ORDER BY created_at DESC 
LIMIT 1;

-- Function to increment photo link access count
CREATE OR REPLACE FUNCTION increment_photo_link_access(link_uuid VARCHAR(255))
RETURNS void AS $$
BEGIN
  UPDATE photo_links 
  SET 
    access_count = access_count + 1,
    last_accessed_at = now(),
    updated_at = now()
  WHERE uuid = link_uuid;
END;
$$ LANGUAGE plpgsql;