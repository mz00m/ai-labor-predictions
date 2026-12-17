-- Install once as the owner after sync in the dedicated research database.
-- Incoming timestamps are UTC ISO strings from research.monitor.capture.
-- The caller has SELECT and INSERT on checks only for this function.
CREATE FUNCTION jobsdata_research.record_checks(batch jsonb)
RETURNS TABLE (source_id text, outcome text, previous_outcome text)
LANGUAGE plpgsql SECURITY INVOKER
SET search_path = pg_catalog, jobsdata_research
AS $body$
DECLARE
    item jsonb;
    signature text;
    stamp text;
    last_signature text;
    last_stamp text;
BEGIN
    IF jsonb_typeof(batch) IS DISTINCT FROM 'array'
       OR jsonb_array_length(batch) NOT BETWEEN 1 AND 100
       OR pg_column_size(batch) > 1048576 THEN
        RAISE EXCEPTION 'Expected between 1 and 100 observations under 1 MiB';
    END IF;
    PERFORM pg_advisory_xact_lock(324196, 1);
    FOR item IN SELECT value FROM jsonb_array_elements(batch)
    LOOP
        source_id := item->>'series';
        outcome := item->>'event';
        stamp := item->>'checked';
        signature := item->>'digest';
        IF source_id IS NULL OR source_id !~ '^[a-z0-9][a-z0-9_-]{0,127}$'
           OR stamp IS NULL OR stamp !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{6}[+]00:00$'
           OR stamp::timestamptz > now() + interval '5 minutes'
           OR outcome IS NULL OR outcome NOT IN ('unverified', 'matched', 'review', 'page')
           OR jsonb_typeof(item->'detail') IS DISTINCT FROM 'object'
           OR (outcome = 'unverified') <> (signature IS NULL)
           OR signature !~ '^[a-f0-9]{64}$' THEN
            RAISE EXCEPTION 'Invalid observation';
        END IF;

        SELECT c.event,c.checked INTO previous_outcome,last_stamp
          FROM jobsdata_research.checks c WHERE c.series = source_id
          ORDER BY c.checked DESC LIMIT 1;
        IF last_stamp >= stamp THEN
            outcome := CASE WHEN last_stamp = stamp THEN 'duplicate' ELSE 'out_of_order' END;
            RETURN NEXT;
            CONTINUE;
        END IF;
        IF outcome = 'page' THEN
            SELECT c.digest INTO last_signature FROM jobsdata_research.checks c
              WHERE c.series = source_id AND c.digest IS NOT NULL ORDER BY c.checked DESC LIMIT 1;
            outcome := CASE WHEN last_signature IS NULL THEN 'baseline'
                            WHEN last_signature = signature THEN 'unchanged' ELSE 'page_changed' END;
        END IF;
        INSERT INTO jobsdata_research.checks(series, checked, digest, event, detail)
          VALUES(source_id, stamp, signature, outcome, (item->'detail')::text);
        RETURN NEXT;
    END LOOP;
END
$body$;

CREATE VIEW jobsdata_research.latest_checks WITH (security_invoker = true) AS
SELECT DISTINCT ON (series) series, checked, event, detail::jsonb AS detail,
       checked::timestamptz < now() - interval '8 days' AS overdue
  FROM jobsdata_research.checks
 ORDER BY series, checked DESC;
