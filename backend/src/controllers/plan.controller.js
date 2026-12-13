const planService = require("../services/plan.service");

async function getPlans(req, res) {
  try {
    const plans = await planService.getActivePlans();

    return res.status(200).json({
      success: true,
      message: "Subscription plans fetched successfully",
      data: { plans },
    });
  } catch (error) {
    console.error("Get plans error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch subscription plans",
    });
  }
}

module.exports = {
  getPlans,
};
