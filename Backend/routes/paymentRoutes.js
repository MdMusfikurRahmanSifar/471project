const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const Payment = require("../models/Payment");
const Event = require("../models/Event");
const Company = require("../models/Company");
const Sponsorship = require("../models/Sponsorship");
const { getGatewayConfig, initiatePayment, validatePayment } = require("../config/sslcommerz");

function buildRedirectUrl(status, transactionId) {
  const { frontendBaseUrl } = getGatewayConfig();
  const params = new URLSearchParams({
    status,
    tran_id: transactionId || ""
  });

  return `${frontendBaseUrl}/payment/status?${params.toString()}`;
}

async function createSponsorshipAndPayment(validationData) {
  const existingPayment = await Payment.findOne({ transactionId: validationData.tran_id });

  if (existingPayment) {
    return existingPayment;
  }

  const company = await Company.findOne({ userId: validationData.value_b });

  if (!company) {
    throw new Error("Company account not found for the payment");
  }

  const sponsorship = await Sponsorship.create({
    eventId: validationData.value_a,
    companyId: company._id,
    amount: Number(validationData.amount || 0),
    status: "pending"
  });

  const payment = await Payment.create({
    sponsorshipId: sponsorship._id,
    amount: Number(validationData.amount || 0),
    method: "SSLCommerz",
    status: "completed",
    transactionId: validationData.tran_id,
    gatewayStatus: validationData.status,
    valId: validationData.val_id,
    bankTransactionId: validationData.bank_tran_id
  });

  return payment;
}

async function handleSuccessCallback(payload, res) {
  try {
    const { status, val_id: valId, tran_id: transactionId } = payload;

    if (!transactionId) {
      return res.redirect(buildRedirectUrl("failed", ""));
    }

    if (!valId || !status || !["VALID", "VALIDATED"].includes(String(status).toUpperCase())) {
      return res.redirect(buildRedirectUrl("failed", transactionId));
    }

    const validationData = await validatePayment(valId);

    if (!["VALID", "VALIDATED"].includes(String(validationData.status || "").toUpperCase())) {
      return res.redirect(buildRedirectUrl("failed", transactionId));
    }

    await createSponsorshipAndPayment(validationData);

    return res.redirect(buildRedirectUrl("success", transactionId));
  } catch (error) {
    return res.redirect(buildRedirectUrl("failed", payload?.tran_id));
  }
}

router.post("/init", async (req, res) => {
  try {
    const { eventId, companyUserId, amount } = req.body;
    const { storeId, storePassword, backendBaseUrl } = getGatewayConfig();

    if (!storeId || !storePassword) {
      return res.status(400).json({ message: "SSLCommerz credentials are missing" });
    }

    const [event, company] = await Promise.all([
      Event.findById(eventId).populate("clubId"),
      Company.findOne({ userId: companyUserId }).populate("userId")
    ]);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (!company) {
      return res.status(404).json({ message: "Company account not found" });
    }

    const payableAmount = Number(amount);

    if (!payableAmount || payableAmount < 10) {
      return res.status(400).json({ message: "Amount must be at least 10 BDT" });
    }

    const tranId = `NS-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    const sslPayload = {
      store_id: storeId,
      store_passwd: storePassword,
      total_amount: payableAmount.toFixed(2),
      currency: "BDT",
      tran_id: tranId,
      success_url: `${backendBaseUrl}/api/payments/success`,
      fail_url: `${backendBaseUrl}/api/payments/fail`,
      cancel_url: `${backendBaseUrl}/api/payments/cancel`,
      ipn_url: `${backendBaseUrl}/api/payments/ipn`,
      product_name: event.title || "Event Sponsorship",
      product_category: "Sponsorship",
      product_profile: "general",
      cus_name: company.companyName || company.userId?.name || "Company User",
      cus_email: company.userId?.email || "company@example.com",
      cus_add1: company.industry || "Dhaka",
      cus_city: "Dhaka",
      cus_state: "Dhaka",
      cus_postcode: "1200",
      cus_country: "Bangladesh",
      cus_phone: "01700000000",
      shipping_method: "NO",
      num_of_item: "1",
      value_a: String(event._id),
      value_b: String(company.userId?._id || companyUserId),
      value_c: String(payableAmount),
      value_d: String(company._id)
    };

    const session = await initiatePayment(sslPayload);

    if (!session?.GatewayPageURL) {
      return res.status(400).json({
        message: session?.failedreason || "SSLCommerz did not return a payment URL"
      });
    }

    res.json({
      gatewayUrl: session.GatewayPageURL,
      transactionId: tranId
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to initialize payment", error: error.message });
  }
});

router.post("/success", async (req, res) => {
  return handleSuccessCallback(req.body, res);
});

router.get("/success", async (req, res) => {
  return handleSuccessCallback(req.query, res);
});

router.post("/fail", async (req, res) => {
  return res.redirect(buildRedirectUrl("failed", req.body?.tran_id));
});

router.get("/fail", async (req, res) => {
  return res.redirect(buildRedirectUrl("failed", req.query?.tran_id));
});

router.post("/cancel", async (req, res) => {
  return res.redirect(buildRedirectUrl("cancelled", req.body?.tran_id));
});

router.get("/cancel", async (req, res) => {
  return res.redirect(buildRedirectUrl("cancelled", req.query?.tran_id));
});

router.post("/ipn", async (req, res) => {
  try {
    const { val_id: valId, tran_id: transactionId } = req.body;

    if (!valId || !transactionId) {
      return res.status(400).json({ message: "Invalid IPN payload" });
    }

    const validationData = await validatePayment(valId);
    await createSponsorshipAndPayment(validationData);

    return res.json({ message: "IPN processed successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to process IPN", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const payment = await Payment.create(req.body);
    res.json(payment);
  } catch (error) {
    res.status(500).json({ message: "Failed to save payment", error: error.message });
  }
});

router.get("/company/:companyUserId", async (req, res) => {
  try {
    const company = await Company.findOne({ userId: req.params.companyUserId });

    if (!company) {
      return res.status(404).json({ message: "Company account not found" });
    }

    const sponsorships = await Sponsorship.find({ companyId: company._id }).select("_id");
    const sponsorshipIds = sponsorships.map((item) => item._id);

    const data = await Payment.find({ sponsorshipId: { $in: sponsorshipIds } })
      .populate({
        path: "sponsorshipId",
        populate: [
          { path: "eventId", model: "Event" },
          { path: "companyId", model: "Company" }
        ]
      })
      .sort({ createdAt: -1 });

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load company payments", error: error.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const data = await Payment.find().populate("sponsorshipId");
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Failed to load payments", error: error.message });
  }
});

module.exports = router;
