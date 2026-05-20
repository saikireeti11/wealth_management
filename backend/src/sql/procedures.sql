CREATE OR REPLACE PROCEDURE insert_audit_log(p_user_id INT,p_action VARCHAR,p_entity_type VARCHAR,p_entity_id VARCHAR,p_metadata JSONB)
LANGUAGE plpgsql AS $$ BEGIN INSERT INTO audit_logs(user_id,action,entity_type,entity_id,metadata) VALUES(p_user_id,p_action,p_entity_type,p_entity_id,COALESCE(p_metadata,'{}'::jsonb)); END; $$;

CREATE OR REPLACE FUNCTION rental_income_summary(p_unified_investor_id VARCHAR) RETURNS TABLE(total_received NUMERIC,transaction_count BIGINT)
LANGUAGE sql AS $$ SELECT COALESCE(SUM(r.amount),0),COUNT(r.id) FROM rental_income_transactions r JOIN real_estate_properties p ON p.id=r.property_id WHERE p.unified_investor_id=p_unified_investor_id AND r.payment_status='RECEIVED'; $$;

CREATE OR REPLACE FUNCTION investor_wealth_summary(p_unified_investor_id VARCHAR) RETURNS TABLE(real_estate_value NUMERIC,rental_income NUMERIC)
LANGUAGE sql AS $$ SELECT COALESCE(SUM(DISTINCT p.current_market_value*p.ownership_percentage/100),0),COALESCE(SUM(r.amount) FILTER (WHERE r.payment_status='RECEIVED'),0) FROM real_estate_properties p LEFT JOIN rental_income_transactions r ON r.property_id=p.id WHERE p.unified_investor_id=p_unified_investor_id AND p.status='ACTIVE'; $$;

CREATE OR REPLACE FUNCTION portfolio_aggregation(p_unified_investor_id VARCHAR) RETURNS JSONB
LANGUAGE plpgsql AS $$ DECLARE result JSONB; BEGIN SELECT jsonb_build_object('unifiedInvestorId',p_unified_investor_id,'realEstateValue',COALESCE(SUM(current_market_value*ownership_percentage/100),0),'propertyCount',COUNT(*)) INTO result FROM real_estate_properties WHERE unified_investor_id=p_unified_investor_id AND status='ACTIVE'; RETURN result; END; $$;
