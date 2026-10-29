UPDATE site_settings
SET setting_value = JSON_ARRAY_APPEND(setting_value, '$', 'delivery_areas')
WHERE setting_key = 'manager_permissions'
  AND JSON_VALID(setting_value)
  AND JSON_CONTAINS(setting_value, JSON_QUOTE('delivery_areas')) = 0;
