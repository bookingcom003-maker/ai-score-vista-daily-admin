-- Keep manual and API-generated daily predictions in independent match-number namespaces.
-- Existing manual records are retained; API rows may use the same date/slot without collisions.
ALTER TABLE public.daily_predictions
  DROP CONSTRAINT IF EXISTS daily_predictions_match_date_match_number_key;

CREATE UNIQUE INDEX IF NOT EXISTS daily_predictions_manual_date_number_unique
  ON public.daily_predictions (match_date, match_number)
  WHERE source = 'manual';

CREATE UNIQUE INDEX IF NOT EXISTS daily_predictions_api_date_number_unique
  ON public.daily_predictions (match_date, match_number)
  WHERE source = 'api_football';

CREATE UNIQUE INDEX IF NOT EXISTS daily_predictions_api_fixture_unique
  ON public.daily_predictions (api_fixture_id)
  WHERE api_fixture_id IS NOT NULL;

COMMENT ON INDEX public.daily_predictions_manual_date_number_unique IS
  'Manual predictions keep their own match-number sequence per Lagos calendar date.';
COMMENT ON INDEX public.daily_predictions_api_date_number_unique IS
  'API-generated predictions use an independent match-number sequence per date.';
