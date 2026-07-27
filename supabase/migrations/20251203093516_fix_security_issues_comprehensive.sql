/*
  # إصلاح مشاكل الأمان والأداء

  ## التحديثات:

  ### 1. إضافة Foreign Key Indexes المفقودة
    - `crm_leads.interested_developer_id`
    - `notifications.activity_id`
    - `notifications.lead_id`

  ### 2. تحسين RLS Policies
    - استبدال `current_setting()` و `auth.<function>()` بـ `(select auth.<function>())`
    - تحسين الأداء للـ Scale الكبير

  ### 3. حذف Unused Indexes
    - 20 index غير مستخدمة

  ### 4. إزالة Duplicate Policies
    - Consolidate policies على جدول `areas`

  ### 5. تعديل Function Search Path
    - جعل Functions بـ `IMMUTABLE` search_path
*/

-- ===========================
-- 1. إضافة Foreign Key Indexes
-- ===========================

CREATE INDEX IF NOT EXISTS idx_crm_leads_interested_developer_id 
  ON crm_leads(interested_developer_id);

CREATE INDEX IF NOT EXISTS idx_notifications_activity_id 
  ON notifications(activity_id);

CREATE INDEX IF NOT EXISTS idx_notifications_lead_id 
  ON notifications(lead_id);

-- ===========================
-- 2. حذف Unused Indexes
-- ===========================

DROP INDEX IF EXISTS idx_resale_listings_area_id;
DROP INDEX IF EXISTS idx_resale_listings_compound_id;
DROP INDEX IF EXISTS idx_resale_listings_user_id;
DROP INDEX IF EXISTS idx_resale_created_at;
DROP INDEX IF EXISTS idx_site_settings_updated_by_admin;
DROP INDEX IF EXISTS idx_developers_name_ar;
DROP INDEX IF EXISTS idx_compounds_area_id;
DROP INDEX IF EXISTS idx_projects_status;
DROP INDEX IF EXISTS idx_career_applications_status;
DROP INDEX IF EXISTS idx_crm_leads_assigned_to;
DROP INDEX IF EXISTS idx_crm_leads_next_follow_up;
DROP INDEX IF EXISTS idx_crm_leads_last_contact_at;
DROP INDEX IF EXISTS idx_crm_leads_interested_project;
DROP INDEX IF EXISTS idx_activities_lead_id;
DROP INDEX IF EXISTS idx_activities_admin_id;
DROP INDEX IF EXISTS idx_activities_scheduled_at;
DROP INDEX IF EXISTS idx_activities_status;
DROP INDEX IF EXISTS idx_notifications_admin_id;
DROP INDEX IF EXISTS idx_notifications_is_read;
DROP INDEX IF EXISTS idx_notifications_created_at;

-- ===========================
-- 3. تحسين RLS Policies - contact_settings
-- ===========================

DROP POLICY IF EXISTS "Admins can insert contact settings" ON contact_settings;
DROP POLICY IF EXISTS "Admins can update contact settings" ON contact_settings;

CREATE POLICY "Admins can insert contact settings"
  ON contact_settings FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

CREATE POLICY "Admins can update contact settings"
  ON contact_settings FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

-- ===========================
-- 4. تحسين RLS Policies - career_applications
-- ===========================

DROP POLICY IF EXISTS "Admins can view career applications" ON career_applications;
DROP POLICY IF EXISTS "Admins can update career applications" ON career_applications;

CREATE POLICY "Admins can view career applications"
  ON career_applications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

CREATE POLICY "Admins can update career applications"
  ON career_applications FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

-- ===========================
-- 5. تحسين RLS Policies - activities
-- ===========================

DROP POLICY IF EXISTS "Admins can view all activities" ON activities;
DROP POLICY IF EXISTS "Admins can create activities" ON activities;
DROP POLICY IF EXISTS "Admins can update activities" ON activities;
DROP POLICY IF EXISTS "Admins can delete activities" ON activities;

CREATE POLICY "Admins can view all activities"
  ON activities FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

CREATE POLICY "Admins can create activities"
  ON activities FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

CREATE POLICY "Admins can update activities"
  ON activities FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

CREATE POLICY "Admins can delete activities"
  ON activities FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

-- ===========================
-- 6. تحسين RLS Policies - notifications
-- ===========================

DROP POLICY IF EXISTS "Admins can view their notifications" ON notifications;
DROP POLICY IF EXISTS "Admins can update their notifications" ON notifications;
DROP POLICY IF EXISTS "Admins can delete their notifications" ON notifications;

CREATE POLICY "Admins can view their notifications"
  ON notifications FOR SELECT
  USING (
    admin_id = (select current_setting('app.admin_id', true))::uuid
    OR EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
      AND admin_users.role = 'super_admin'
    )
  );

CREATE POLICY "Admins can update their notifications"
  ON notifications FOR UPDATE
  USING (admin_id = (select current_setting('app.admin_id', true))::uuid);

CREATE POLICY "Admins can delete their notifications"
  ON notifications FOR DELETE
  USING (admin_id = (select current_setting('app.admin_id', true))::uuid);

-- ===========================
-- 7. إزالة Duplicate Policies - areas
-- ===========================

DROP POLICY IF EXISTS "Allow insert areas" ON areas;
DROP POLICY IF EXISTS "Allow update areas" ON areas;
DROP POLICY IF EXISTS "Allow delete areas" ON areas;
DROP POLICY IF EXISTS "Admins can insert areas" ON areas;
DROP POLICY IF EXISTS "Admins can update areas" ON areas;
DROP POLICY IF EXISTS "Admins can delete areas" ON areas;

-- Recreate unified policies for areas
CREATE POLICY "Admins can view areas"
  ON areas FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert areas"
  ON areas FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

CREATE POLICY "Admins can update areas"
  ON areas FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

CREATE POLICY "Admins can delete areas"
  ON areas FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM admin_users
      WHERE admin_users.id = (select current_setting('app.admin_id', true))::uuid
    )
  );

-- ===========================
-- 8. تحسين Function Search Path
-- ===========================

DROP FUNCTION IF EXISTS check_overdue_activities();
DROP FUNCTION IF EXISTS check_inactive_leads();

CREATE OR REPLACE FUNCTION check_overdue_activities()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO notifications (admin_id, lead_id, activity_id, type, title, message)
  SELECT 
    a.admin_id,
    a.lead_id,
    a.id,
    'overdue',
    'Overdue Activity',
    'Activity "' || a.title || '" is overdue'
  FROM activities a
  WHERE a.status = 'scheduled'
    AND a.scheduled_at < now()
    AND NOT EXISTS (
      SELECT 1 FROM notifications n
      WHERE n.activity_id = a.id
      AND n.type = 'overdue'
      AND n.created_at > now() - interval '1 hour'
    );
END;
$$;

CREATE OR REPLACE FUNCTION check_inactive_leads()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO notifications (admin_id, lead_id, type, title, message)
  SELECT 
    l.assigned_to,
    l.id,
    'missed_followup',
    'Lead Requires Attention',
    'No action on lead "' || l.full_name || '" for 24 hours'
  FROM crm_leads l
  WHERE l.assigned_to IS NOT NULL
    AND l.status NOT IN ('closed', 'converted')
    AND (
      l.last_contact_at IS NULL 
      OR l.last_contact_at < now() - interval '24 hours'
    )
    AND l.created_at < now() - interval '24 hours'
    AND NOT EXISTS (
      SELECT 1 FROM notifications n
      WHERE n.lead_id = l.id
      AND n.type = 'missed_followup'
      AND n.created_at > now() - interval '12 hours'
    );
END;
$$;

-- ===========================
-- 9. تحليل الجداول والـ Indexes
-- ===========================

-- تحليل الجداول الكبيرة للأداء الأفضل
ANALYZE crm_leads;
ANALYZE activities;
ANALYZE notifications;
ANALYZE areas;
ANALYZE contact_settings;
ANALYZE career_applications;