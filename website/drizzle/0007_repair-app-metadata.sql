-- Better Auth stored this column as a JSON string before 1.7.30, and `||` on a string builds an array instead of merging.
-- Later array elements are later edits, so they win.
UPDATE "oauth_client" SET "metadata" = (
	SELECT jsonb_object_agg(entry.key, entry.value ORDER BY part.position)
	FROM jsonb_array_elements(CASE jsonb_typeof("metadata") WHEN 'array' THEN "metadata" ELSE jsonb_build_array("metadata") END) WITH ORDINALITY AS part(value, position)
	CROSS JOIN LATERAL jsonb_each(CASE jsonb_typeof(part.value) WHEN 'string' THEN (part.value #>> '{}')::jsonb ELSE part.value END) AS entry
)
WHERE jsonb_typeof("metadata") IN ('string', 'array');
