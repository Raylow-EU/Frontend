/**
 * Migration Helper - Utility to help migrate existing CSRD users to new multi-framework structure
 */

import { migrateLegacyCSRDData, addUserFramework } from '../services/complianceService';

/**
 * Check if user needs migration from legacy CSRD structure
 */
export const checkMigrationNeeded = async (userId) => {
  try {
    // Check if user has legacy CSRD data
    const { db } = await import('../../firebase/config');
    const { collection, query, where, getDocs } = await import('firebase/firestore');

    // Check for legacy csrdSubmissions
    const legacySubmissionsQuery = query(
      collection(db, 'csrdSubmissions'),
      where('userId', '==', userId)
    );
    const legacySubmissions = await getDocs(legacySubmissionsQuery);

    return !legacySubmissions.empty;
  } catch (error) {
    console.error('Error checking migration need:', error);
    return false;
  }
};

/**
 * Perform migration for existing CSRD users
 */
export const migrateUserData = async (userId) => {
  try {
    console.log('Starting user migration for:', userId);

    // Add CSRD framework to user's account
    await addUserFramework(userId, 'csrd');

    // Migrate legacy CSRD data
    await migrateLegacyCSRDData(userId);

    console.log('User migration completed for:', userId);
    return true;
  } catch (error) {
    console.error('Error during user migration:', error);
    throw error;
  }
};

/**
 * Show migration banner/notification to users
 */
export const showMigrationNotification = (onMigrate) => {
  // This could be implemented as a banner component
  return {
    type: 'migration',
    title: 'Account Upgrade Available',
    message: 'We\'ve upgraded our compliance system! Click here to migrate your CSRD data to the new multi-framework system.',
    action: 'Upgrade Now',
    onClick: onMigrate,
  };
};

export default {
  checkMigrationNeeded,
  migrateUserData,
  showMigrationNotification,
};