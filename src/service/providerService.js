const providerRepository = require("../repo/providerRepository");
const { getAvailableServiceSlots } = require("./serviceServices");
const AppError = require("../util/AppError");

const providerService = {
  getProviderDetails: async (providerId) => {
    const provider = await providerRepository.getProviderDetails(providerId);
    if (!provider) throw new AppError(404, "Provider not found");
    return provider;
  },

  getProviderProfile: async (providerId) => {
    const profile = await providerRepository.getProviderProfile(providerId);
    if (!profile) throw new AppError(404, "Provider profile not found");
    return profile;
  },

  updateProviderProfile: async (providerId, data) => {
    const profile = await providerRepository.updateProviderProfile(
      providerId,
      data,
    );
    if (!profile) throw new AppError(404, "Provider profile not found");
    return profile;
  },

  searchProviders: async (query) =>
    providerRepository.searchProviders(query),

  getAvailableSlots: async (providerId, query) =>
    getAvailableServiceSlots({ id: providerId }, query),
};

module.exports = providerService;
