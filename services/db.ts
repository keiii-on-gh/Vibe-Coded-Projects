import { AssessmentResult } from "../types";

const DB_KEY = 'ua_tlmc_ojt_assessments_db';

export const db = {
  // Get all records
  getAll: (): AssessmentResult[] => {
    try {
      const data = localStorage.getItem(DB_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Database Read Error", e);
      return [];
    }
  },

  // Save a new record
  save: (result: AssessmentResult): void => {
    try {
      const current = db.getAll();
      const updated = [result, ...current]; // Prepend new result
      localStorage.setItem(DB_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Database Write Error", e);
    }
  },

  // Update a specific record (e.g., status change)
  updateStatus: (id: string, status: 'Approved' | 'Retake'): AssessmentResult[] => {
    try {
      const current = db.getAll();
      const updated = current.map(item => 
        item.id === id ? { ...item, status } : item
      );
      localStorage.setItem(DB_KEY, JSON.stringify(updated));
      return updated;
    } catch (e) {
      console.error("Database Update Error", e);
      return [];
    }
  },

  // Clear database (for debug/testing)
  clear: () => {
    localStorage.removeItem(DB_KEY);
  }
};