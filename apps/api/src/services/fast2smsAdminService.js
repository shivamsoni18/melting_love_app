import axios from "axios";
import env from "../config/env.js";

export const sendAdminAlert = async ({ mobile, message }) => {
  try {
    if (!env.DLT_TEMPLATE_ID || !env.DLT_SENDER_ID) {
      console.log("Admin SMS skipped: DLT not configured");
      return;
    }

    const url = "https://www.fast2sms.com/dev/bulkV2";

    const params = {
      route: "v3",
      sender_id: env.DLT_SENDER_ID,
      message,
      template_id: env.DLT_TEMPLATE_ID,
      numbers: mobile
    };

    const headers = { authorization: env.FAST2SMS_API_KEY };

    await axios.get(url, { params, headers });
  } catch (err) {
    console.error("Admin SMS Error:", err.response?.data || err.message);
  }
};

