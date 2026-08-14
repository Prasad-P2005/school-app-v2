import { adminRepository } from '../repositories/admin.repository.js';

/**
 * Admin-only, read-only access to school-level student data. The full roster is
 * returned and the admin app performs client-side filtering/sorting.
 */
export class AdminService {
  async listStudents() {
    const rows = await adminRepository.listStudents();

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      image: row.image,
      emailVerified: row.emailVerified,
      createdAt: row.createdAt.toISOString(),
      standardId: row.standardId,
      standardName: row.standardName,
      standardOrder: row.standardOrder,
      fullName: row.fullName,
      dob: row.dob,
      gender: row.gender,
      schoolName: row.schoolName,
      section: row.section,
      rollNumber: row.rollNumber,
      parent: row.parentUserId
        ? {
            name: row.parentName,
            relationship: row.parentRelationship,
            email: row.parentEmail,
            mobile: row.parentMobile,
            altContact: row.parentAltContact,
            verified: Boolean(row.parentVerifiedAt),
          }
        : null,
    }));
  }
}

export const adminService = new AdminService();
