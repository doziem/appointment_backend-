const providerService = require("../service/providerService");

const providerController = {
  getProfile: async (req, res) => {
    const profile = await providerService.getProviderProfile(req.providerId);
    res.json(profile);
  },

  updateProfile: async (req, res) => {
    const updatedProfile = await providerService.updateProviderProfile(
      req.providerId,
      req.valid.body,
    );
    res.json(updatedProfile);
  },

  searchProviders: async (req, res) => {
    const providers = await providerService.searchProviders(req.valid.query);
    res.json({ data: providers });
  },

  getProviderDetails: async (req, res) => {
    const provider = await providerService.getProviderDetails(
      req.valid.params.id,
    );
    res.json(provider);
  },

  getAvailableSlots: async (req, res) => {
    const slots = await providerService.getAvailableSlots(
      req.valid.params.id,
      req.valid.query,
    );
    res.json(slots);
  },
};

module.exports = providerController;
