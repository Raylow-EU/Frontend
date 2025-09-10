/**
 * Compliance Framework Registry
 * Central registry for all available compliance frameworks
 */

import { csrdConfig } from './csrd/config.js';
import { gdprConfig } from './gdpr/config.js';
import { esrsConfig } from './esrs/config.js';
import { soxConfig } from './sox/config.js';

export const FRAMEWORK_REGISTRY = {
  csrd: csrdConfig,
  gdpr: gdprConfig,
  esrs: esrsConfig,
  sox: soxConfig,
};

export const FRAMEWORK_TYPES = Object.keys(FRAMEWORK_REGISTRY);

/**
 * Get framework configuration by ID
 * @param {string} frameworkId - The framework identifier
 * @returns {object} Framework configuration object
 */
export const getFrameworkConfig = (frameworkId) => {
  const config = FRAMEWORK_REGISTRY[frameworkId];
  if (!config) {
    throw new Error(`Framework '${frameworkId}' not found in registry`);
  }
  return config;
};

/**
 * Get all available frameworks
 * @returns {Array} Array of framework objects with basic info
 */
export const getAvailableFrameworks = () => {
  return Object.entries(FRAMEWORK_REGISTRY).map(([id, config]) => ({
    id,
    name: config.metadata.name,
    description: config.metadata.description,
    version: config.metadata.version,
    category: config.metadata.category,
    isActive: config.metadata.isActive,
    complexity: config.metadata.complexity,
    estimatedTime: config.metadata.estimatedTime,
  }));
};

/**
 * Validate if framework exists and is active
 * @param {string} frameworkId - The framework identifier
 * @returns {boolean} Whether framework is valid and active
 */
export const isValidFramework = (frameworkId) => {
  const config = FRAMEWORK_REGISTRY[frameworkId];
  return config && config.metadata.isActive;
};

/**
 * Get framework by category
 * @param {string} category - Framework category (e.g., 'environmental', 'privacy', 'governance')
 * @returns {Array} Array of frameworks in that category
 */
export const getFrameworksByCategory = (category) => {
  return getAvailableFrameworks().filter(
    framework => framework.category === category
  );
};

export default FRAMEWORK_REGISTRY;