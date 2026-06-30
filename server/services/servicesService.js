// services/servicesService.js
const { readJSON, writeJSON } = require("../utils/fileStore");

const FILE = "services.json";

function getAllServices({ includeInactive = false } = {}) {
  const services = readJSON(FILE, []);
  return includeInactive ? services : services.filter((s) => s.active !== false);
}

function getServiceById(id) {
  const services = readJSON(FILE, []);
  return services.find((s) => s.id === id) || null;
}

function saveAllServices(services) {
  writeJSON(FILE, services);
  return services;
}

function upsertService(service) {
  const services = readJSON(FILE, []);
  const idx = services.findIndex((s) => s.id === service.id);
  if (idx >= 0) {
    services[idx] = { ...services[idx], ...service };
  } else {
    services.push(service);
  }
  saveAllServices(services);
  return services;
}

function deleteService(id) {
  const services = readJSON(FILE, []);
  const filtered = services.filter((s) => s.id !== id);
  saveAllServices(filtered);
  return filtered;
}

module.exports = {
  getAllServices,
  getServiceById,
  saveAllServices,
  upsertService,
  deleteService,
};
