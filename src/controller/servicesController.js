const { servicesCreation } = require("../service/serviceServices");

const servicesController = async (req, res) => {
  const { rows } = await servicesCreation(req.valid.body);
  res.status(201).json(rows[0]);
};

module.exports = { servicesController };
