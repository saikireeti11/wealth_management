CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at=NOW(); RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS trg_properties_updated_at ON real_estate_properties;
CREATE TRIGGER trg_properties_updated_at BEFORE UPDATE ON real_estate_properties FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE OR REPLACE FUNCTION audit_property_changes() RETURNS TRIGGER LANGUAGE plpgsql AS $$ BEGIN INSERT INTO audit_logs(action,entity_type,entity_id,metadata) VALUES(TG_OP,TG_TABLE_NAME,COALESCE(NEW.id,OLD.id)::text,jsonb_build_object('old',to_jsonb(OLD),'new',to_jsonb(NEW))); RETURN COALESCE(NEW,OLD); END; $$;
DROP TRIGGER IF EXISTS trg_property_audit ON real_estate_properties;
CREATE TRIGGER trg_property_audit AFTER INSERT OR UPDATE OR DELETE ON real_estate_properties FOR EACH ROW EXECUTE FUNCTION audit_property_changes();

CREATE OR REPLACE FUNCTION track_property_valuation_update() RETURNS TRIGGER LANGUAGE plpgsql AS $$ BEGIN IF NEW.current_market_value IS DISTINCT FROM OLD.current_market_value THEN INSERT INTO property_valuation_history(property_id,valuation_amount,valuation_date,valuation_source,notes) VALUES(NEW.id,NEW.current_market_value,CURRENT_DATE,'SYSTEM_TRIGGER','Tracked from property current_market_value update'); END IF; RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS trg_property_valuation_tracking ON real_estate_properties;
CREATE TRIGGER trg_property_valuation_tracking AFTER UPDATE OF current_market_value ON real_estate_properties FOR EACH ROW EXECUTE FUNCTION track_property_valuation_update();
