-- Enquiries from the /advertise page. The public key may insert only; nobody
-- can read them except through the dashboard / service key. This is the one
-- vizag table the public key can touch: USAGE on the schema exposes nothing
-- else, because no other vizag table grants anything to anon.
CREATE TABLE vizag.ad_enquiries (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name       TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 100),
    business   TEXT NOT NULL CHECK (char_length(business) BETWEEN 2 AND 150),
    contact    TEXT NOT NULL CHECK (char_length(contact) BETWEEN 5 AND 150),
    interest   TEXT NOT NULL CHECK (interest IN ('top_banner', 'sidebar', 'area_spotlight', 'other')),
    area       TEXT CHECK (char_length(area) <= 100),
    message    TEXT CHECK (char_length(message) <= 1500),
    status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE vizag.ad_enquiries ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA vizag TO anon, authenticated;
GRANT INSERT ON vizag.ad_enquiries TO anon, authenticated;
GRANT ALL ON vizag.ad_enquiries TO service_role;
CREATE POLICY "submit enquiry" ON vizag.ad_enquiries
    FOR INSERT TO anon, authenticated WITH CHECK (status = 'new');
