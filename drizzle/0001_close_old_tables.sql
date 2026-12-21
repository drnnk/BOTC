DELETE FROM rooms WHERE code IN ('3CD5E8B','3DB9A92','54FF7BA','609340E','71DCF0F','B4D955D','BAE6A09','E0D2360','F1EFA0E') AND json_extract(body, '$.phase') <> 'Épilogue';
