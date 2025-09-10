/**
 * ComplianceService - Unified service for multi-regulation compliance operations
 * Replaces hardcoded CSRD-specific Firebase operations
 */

import { db } from "../../firebase/config";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

// ============================================================================
// USER FRAMEWORK MANAGEMENT
// ============================================================================

/**
 * Get user's available frameworks and settings
 */
export const getUserFrameworks = async (userId) => {
  try {
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      // Return default CSRD framework for existing users
      return [{ frameworkId: "csrd", isDefault: true, enabledAt: new Date() }];
    }

    const userData = userDoc.data();
    return (
      userData.frameworks || [
        { frameworkId: "csrd", isDefault: true, enabledAt: new Date() },
      ]
    );
  } catch (error) {
    console.error("Error getting user frameworks:", error);
    throw error;
  }
};

/**
 * Add framework to user's account
 */
export const addUserFramework = async (userId, frameworkId) => {
  try {
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    const currentFrameworks = userDoc.exists()
      ? userDoc.data().frameworks || []
      : [];

    // Check if framework already exists
    if (currentFrameworks.some((f) => f.frameworkId === frameworkId)) {
      return currentFrameworks;
    }

    const updatedFrameworks = [
      ...currentFrameworks,
      {
        frameworkId,
        isDefault: currentFrameworks.length === 0, // First framework is default
        enabledAt: new Date(),
      },
    ];

    await updateDoc(userRef, {
      frameworks: updatedFrameworks,
      updatedAt: new Date(),
    });

    return updatedFrameworks;
  } catch (error) {
    console.error("Error adding user framework:", error);
    throw error;
  }
};

/**
 * Set user's default framework
 */
export const setUserDefaultFramework = async (userId, frameworkId) => {
  try {
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
      throw new Error("User not found");
    }

    const userData = userDoc.data();
    const frameworks = userData.frameworks || [];

    // Update default flags
    const updatedFrameworks = frameworks.map((framework) => ({
      ...framework,
      isDefault: framework.frameworkId === frameworkId,
    }));

    await updateDoc(userRef, {
      frameworks: updatedFrameworks,
      updatedAt: new Date(),
    });

    return updatedFrameworks;
  } catch (error) {
    console.error("Error setting default framework:", error);
    throw error;
  }
};

// ============================================================================
// FORM SUBMISSIONS
// ============================================================================

/**
 * Save form submission for any framework
 */
export const saveFormSubmission = async (userId, frameworkId, formData) => {
  try {
    const submissionData = {
      userId,
      frameworkId,
      formData,
      timestamp: serverTimestamp(),
      status: "draft",
    };

    // Use new multi-framework path: users/{userId}/frameworks/{frameworkId}/submissions
    const submissionsRef = collection(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "submissions"
    );
    const docRef = await addDoc(submissionsRef, submissionData);

    return docRef.id;
  } catch (error) {
    console.error("Error saving form submission:", error);
    throw error;
  }
};

/**
 * Submit final form (mark as completed)
 */
export const submitForm = async (userId, frameworkId, formData) => {
  try {
    console.log('Submitting form with:', { userId, frameworkId, formDataKeys: Object.keys(formData) });
    
    const submissionData = {
      userId,
      frameworkId,
      formData,
      timestamp: serverTimestamp(),
      status: "submitted",
      submittedAt: new Date(),
    };

    // Save to submissions collection
    const submissionsRef = collection(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "submissions"
    );
    
    console.log('Writing to path:', `users/${userId}/frameworks/${frameworkId}/submissions`);
    const docRef = await addDoc(submissionsRef, submissionData);
    console.log('Form submitted successfully with document ID:', docRef.id);

    // Also update dashboard with new report
    await addReportToDashboard(userId, frameworkId, {
      id: docRef.id,
      title: `${frameworkId.toUpperCase()} Report - ${new Date().toLocaleDateString()}`,
      date: new Date(),
      type: frameworkId.toUpperCase(),
      status: "Submitted",
    });

    return docRef.id;
  } catch (error) {
    console.error("Error submitting form:", error);
    throw error;
  }
};

/**
 * Get user's form submissions for a framework
 */
export const getUserSubmissions = async (userId, frameworkId) => {
  try {
    console.log('Getting submissions for:', { userId, frameworkId });
    const submissionsRef = collection(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "submissions"
    );
    
    // Remove the redundant where clause since we're already in the user's subcollection
    const snapshot = await getDocs(submissionsRef);
    console.log('Found submissions:', snapshot.size);

    return snapshot.docs.map((doc) => {
      console.log('Submission doc:', doc.id, doc.data());
      return {
        id: doc.id,
        ...doc.data(),
      };
    });
  } catch (error) {
    console.error("Error getting user submissions:", error);
    throw error;
  }
};

/**
 * Check if user has submitted forms for a framework
 */
export const hasSubmittedForms = async (userId, frameworkId) => {
  try {
    const submissions = await getUserSubmissions(userId, frameworkId);
    return submissions.some(submission => submission.status === 'submitted');
  } catch (error) {
    console.error("Error checking submitted forms:", error);
    return false;
  }
};

/**
 * Get framework completion status for user
 */
export const getFrameworkStatus = async (userId, frameworkId) => {
  try {
    const submissions = await getUserSubmissions(userId, frameworkId);
    
    if (submissions.length === 0) {
      return { status: 'not_started', submissions: [] };
    }
    
    const hasSubmitted = submissions.some(submission => submission.status === 'submitted');
    const hasDrafts = submissions.some(submission => submission.status === 'draft');
    
    if (hasSubmitted) {
      return { status: 'completed', submissions };
    } else if (hasDrafts) {
      return { status: 'in_progress', submissions };
    } else {
      return { status: 'not_started', submissions };
    }
  } catch (error) {
    console.error("Error getting framework status:", error);
    return { status: 'unknown', submissions: [] };
  }
};

// ============================================================================
// DASHBOARD DATA
// ============================================================================

/**
 * Get dashboard data for specific framework
 */
export const getFrameworkDashboardData = async (userId, frameworkId) => {
  try {
    const dashboardRef = doc(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "dashboardData",
      "main"
    );
    const dashboardDoc = await getDoc(dashboardRef);

    if (dashboardDoc.exists()) {
      return dashboardDoc.data();
    }

    // Generate default data for framework
    const defaultData = await generateFrameworkDashboardData(
      userId,
      frameworkId
    );
    await setDoc(dashboardRef, defaultData);

    return defaultData;
  } catch (error) {
    console.error("Error getting framework dashboard data:", error);
    throw error;
  }
};

/**
 * Generate framework-specific dashboard data
 */
const generateFrameworkDashboardData = async (userId, frameworkId) => {
  // Get user data for scaling
  const userRef = doc(db, "users", userId);
  const userDoc = await getDoc(userRef);
  const userData = userDoc.exists() ? userDoc.data() : {};

  // Framework-specific data generation
  switch (frameworkId) {
    case "csrd":
      return generateCSRDDashboardData(userData);
    case "gdpr":
      return generateGDPRDashboardData(userData);
    default:
      return generateDefaultDashboardData(userData);
  }
};

/**
 * Generate CSRD-specific dashboard data (migrated from dashboardService.js)
 */
const generateCSRDDashboardData = (userData) => {
  const companySize = userData?.companySize || "1-10";

  let sizeFactor = 1;
  switch (companySize) {
    case "11-50":
      sizeFactor = 5;
      break;
    case "51-200":
      sizeFactor = 20;
      break;
    case "201-1000":
      sizeFactor = 100;
      break;
    case "1000+":
      sizeFactor = 500;
      break;
    default:
      sizeFactor = 1;
  }

  const generateMonthlyData = () => {
    const baseValue = 100 * sizeFactor;
    return Array.from({ length: 12 }, (_, i) => {
      const seasonality = 1 + 0.2 * Math.sin((i / 11) * Math.PI * 2);
      const randomness = 0.9 + Math.random() * 0.2;
      return Math.round(baseValue * seasonality * randomness);
    });
  };

  return {
    frameworkId: "csrd",
    stats: {
      totalSales: Math.round(1500 * sizeFactor * (0.8 + Math.random() * 0.4)),
      totalEmissions: Math.round(
        2000 * sizeFactor * (0.8 + Math.random() * 0.4)
      ),
      complianceScore: Math.round(70 + Math.random() * 25),
    },
    chartData: {
      emissionsByScope: {
        scope1: 8,
        scope2: 15,
        scope3: 77,
      },
      monthlyEmissions: generateMonthlyData(),
      yearlyReduction: Math.round(5 + Math.random() * 15),
    },
    tables: {
      recentReports: [],
    },
    lastUpdated: new Date(),
  };
};

/**
 * Generate GDPR-specific dashboard data
 */
const generateGDPRDashboardData = () => {
  return {
    frameworkId: "gdpr",
    stats: {
      dataSubjects: Math.round(1000 + Math.random() * 5000),
      dataRequests: Math.round(10 + Math.random() * 50),
      complianceScore: Math.round(75 + Math.random() * 20),
    },
    chartData: {
      requestTypes: {
        access: 45,
        deletion: 30,
        rectification: 15,
        portability: 10,
      },
      monthlyRequests: Array.from({ length: 12 }, () =>
        Math.round(5 + Math.random() * 15)
      ),
    },
    tables: {
      recentRequests: [],
    },
    lastUpdated: new Date(),
  };
};

/**
 * Generate default dashboard data
 */
const generateDefaultDashboardData = () => {
  return {
    stats: {
      complianceScore: Math.round(60 + Math.random() * 30),
    },
    chartData: {},
    tables: {
      recentReports: [],
    },
    lastUpdated: new Date(),
  };
};

/**
 * Update framework dashboard data
 */
export const updateFrameworkDashboardData = async (
  userId,
  frameworkId,
  updatedData
) => {
  try {
    const dashboardRef = doc(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "dashboardData",
      "main"
    );
    await updateDoc(dashboardRef, {
      ...updatedData,
      lastUpdated: new Date(),
    });
    return true;
  } catch (error) {
    console.error("Error updating framework dashboard data:", error);
    throw error;
  }
};

/**
 * Add report to framework dashboard
 */
export const addReportToDashboard = async (userId, frameworkId, reportData) => {
  try {
    const dashboardRef = doc(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "dashboardData",
      "main"
    );
    const dashboardDoc = await getDoc(dashboardRef);

    if (!dashboardDoc.exists()) {
      // Create dashboard data if it doesn't exist
      const defaultData = await generateFrameworkDashboardData(userId, frameworkId);
      await setDoc(dashboardRef, defaultData);
      
      // Now add the report to the newly created dashboard
      const updatedReports = [reportData].slice(0, 5);
      await updateDoc(dashboardRef, {
        "tables.recentReports": updatedReports,
        lastUpdated: new Date(),
      });
    } else {
      // Dashboard exists, add report to existing reports
      const dashboardData = dashboardDoc.data();
      const recentReports = dashboardData.tables?.recentReports || [];
      const updatedReports = [reportData, ...recentReports].slice(0, 5);

      await updateDoc(dashboardRef, {
        "tables.recentReports": updatedReports,
        lastUpdated: new Date(),
      });
    }

    return true;
  } catch (error) {
    console.error("Error adding report to dashboard:", error);
    throw error;
  }
};

// ============================================================================
// CHAT SESSIONS
// ============================================================================

/**
 * Create chat session for specific framework
 */
export const createFrameworkChatSession = async (userId, frameworkId) => {
  try {
    const sessionData = {
      userId,
      frameworkId,
      title: `${frameworkId.toUpperCase()} Chat ${new Date().toLocaleDateString()}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      messages: [],
    };

    const chatRef = collection(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "chatSessions"
    );
    const docRef = await addDoc(chatRef, sessionData);

    return {
      id: docRef.id,
      ...sessionData,
    };
  } catch (error) {
    console.error("Error creating framework chat session:", error);
    throw error;
  }
};

/**
 * Get user's chat sessions for framework
 */
export const getFrameworkChatSessions = async (userId, frameworkId) => {
  try {
    const chatRef = collection(
      db,
      "users",
      userId,
      "frameworks",
      frameworkId,
      "chatSessions"
    );
    const q = query(chatRef, where("userId", "==", userId));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error getting framework chat sessions:", error);
    throw error;
  }
};

// ============================================================================
// MIGRATION HELPERS
// ============================================================================

/**
 * Migrate existing CSRD data to new structure
 */
export const migrateLegacyCSRDData = async (userId) => {
  try {
    console.log("Starting CSRD data migration for user:", userId);

    // Migrate csrdSubmissions to new structure
    const legacySubmissionsQuery = query(
      collection(db, "csrdSubmissions"),
      where("userId", "==", userId)
    );
    const legacySubmissions = await getDocs(legacySubmissionsQuery);

    for (const doc of legacySubmissions.docs) {
      const data = doc.data();

      // Save to new location
      await saveFormSubmission(userId, "csrd", data.formData);

      // Delete from old location (optional - keep for safety)
      // await deleteDoc(doc.ref);
    }

    // Migrate dashboard data
    const legacyDashboardRef = doc(db, "dashboardData", userId);
    const legacyDashboard = await getDoc(legacyDashboardRef);

    if (legacyDashboard.exists()) {
      const dashboardData = { ...legacyDashboard.data(), frameworkId: "csrd" };
      const newDashboardRef = doc(
        db,
        "users",
        userId,
        "frameworks",
        "csrd",
        "dashboardData",
        "main"
      );
      await setDoc(newDashboardRef, dashboardData);
    }

    console.log("CSRD data migration completed for user:", userId);
    return true;
  } catch (error) {
    console.error("Error migrating legacy CSRD data:", error);
    throw error;
  }
};
