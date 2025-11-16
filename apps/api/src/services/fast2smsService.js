import axios from "axios";
import env from "../config/env.js";

export const sendOtpFast2SMS = async (mobile, otp) => {
  try {
    const url = `https://www.fast2sms.com/dev/bulkV2`;

    // Use DLT SMS API if DLT is configured, otherwise use promotional route
    if (env.DLT_TEMPLATE_ID && env.DLT_SENDER_ID) {
      // Use DLT SMS API (route v3)
      const params = {
        authorization: env.FAST2SMS_API_KEY,
        route: "v3",
        sender_id: env.DLT_SENDER_ID,
        message: `Your OTP is ${otp}. Valid for ${env.OTP_EXP_MINUTES || 5} minutes.`,
        template_id: env.DLT_TEMPLATE_ID,
        numbers: mobile
      };

      const headers = {
        "Content-Type": "application/json"
      };

      console.log("Sending OTP via Fast2SMS (DLT):", { mobile, otp: "HIDDEN" });

      const res = await axios.get(url, { params, headers });

      console.log("Fast2SMS Response:", res.data);

      return res.data;
    } else {
      // Use promotional route (route q) - doesn't require DLT
      const params = {
        authorization: env.FAST2SMS_API_KEY,
        route: "q",
        message: `Your OTP is ${otp}. Valid for ${env.OTP_EXP_MINUTES || 5} minutes.`,
        numbers: mobile
      };

      const headers = {
        "Content-Type": "application/json"
      };

      console.log("Sending OTP via Fast2SMS (Promotional):", { mobile, otp: "HIDDEN" });

      const res = await axios.get(url, { params, headers });

      console.log("Fast2SMS Response:", res.data);

      return res.data;
    }
  } catch (err) {
    console.error("Fast2SMS OTP Error:", err.response?.data || err.message);
    throw new Error("Failed to send OTP via Fast2SMS");
  }
};

