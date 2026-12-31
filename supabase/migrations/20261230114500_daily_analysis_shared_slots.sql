-- Restore one shared unique slot sequence across manual and API picks.
DROP INDEX IF EXISTS public.daily_predictions_manual_date_number_unique;
DROP INDEX IF EXISTS public.daily_predictions_api_date_number_unique;
CREATE UNIQUE INDEX IF NOT EXISTS daily_predictions_match_date_number_unique
  ON public.daily_predictions (match_date, match_number);
COMMENT ON INDEX public.daily_predictions_match_date_number_unique IS
  'All manual and API-generated Daily Analysis predictions share one unique 1-5 slot sequence per date.';
