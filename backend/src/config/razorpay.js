import Razorpay from "razorpay";

const isMockMode = process.env.USE_MOCK_PAYMENT === "true";

const razorpay = isMockMode
  ? null
  : new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

export default razorpay;