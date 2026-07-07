
CREATE OR REPLACE FUNCTION public.encrypt_broker_password(plaintext text, key text)
RETURNS bytea
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
  SELECT extensions.pgp_sym_encrypt(plaintext, key);
$$;
REVOKE EXECUTE ON FUNCTION public.encrypt_broker_password(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.encrypt_broker_password(text, text) TO service_role;
