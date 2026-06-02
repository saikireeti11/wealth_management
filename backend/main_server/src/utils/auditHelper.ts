import InvestorAuditLog from "../models/investorAuditLog.model";

/**
 * Create an investor audit log entry
 * @param {Object} params
 * @param {number} params.user_id - Investor's user ID (from req.user.id)
 * @param {string} params.action - Action name (e.g., "BUY_STOCK", "SELL_MUTUAL_FUND")
 * @param {string} params.module - Module name (e.g., "STOCKS", "MUTUAL_FUNDS", "AUTH")
 * @param {string} params.description - Human-readable description
 * @param {Object} params.req - Express request object (for IP, user-agent, URL)
 * @param {Object} [params.old_value] - Previous state (for updates)
 * @param {Object} [params.new_value] - New state (for creates/updates)
 * @param {string} [params.status] - "SUCCESS" or "FAILED"
 */
const createInvestorAuditLog = async ({

  user_id,
  action,
  module: auditModule,
  description,
  req,
  old_value,
  new_value,
  status = "SUCCESS",

}: {
  user_id: number;
  action: string;
  module: string;
  description: string;
  req: any;
  old_value?: any;
  new_value?: any;
  status?: string;
}) => {

  try {

    await InvestorAuditLog.create({

      investor_id: user_id,

      investor_name:
        req?.user?.first_name
          ? `${req.user.first_name || ""} ${req.user.last_name || ""}`.trim()
          : undefined,

      investor_email:
        req?.user?.email,

      investor_pan:
        req?.user?.pan,

      action,
      module: auditModule,
      description,

      request_method:
        req?.method,

      request_url:
        req?.originalUrl,

      request_body:
        req?.body
          ? JSON.parse(
              JSON.stringify(req.body)
            )
          : undefined,

      old_value:
        old_value || undefined,

      new_value:
        new_value || undefined,

      ip_address:
        req?.ip,

      user_agent:
        req?.headers?.["user-agent"],

      status,
    });

  } catch (error) {

    console.error(
      "Failed to create investor audit log:",
      error
    );
  }
};

export default createInvestorAuditLog;
