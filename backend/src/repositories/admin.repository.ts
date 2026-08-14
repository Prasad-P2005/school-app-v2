import { and, asc, eq, isNull } from 'drizzle-orm';

import { db } from '../db/index.js';
import { parentDetails, standards, studentProfiles, user } from '../db/schema/index.js';

/**
 * Read-only data access for the admin application. Students are users with a
 * `student_profiles` row, so the inner join on `user` naturally excludes
 * allowlisted admins (who have no profile row).
 */
export const adminRepository = {
  listStudents() {
    return db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt,
        standardId: studentProfiles.standardId,
        standardName: standards.name,
        standardOrder: standards.order,
        fullName: studentProfiles.fullName,
        dob: studentProfiles.dob,
        gender: studentProfiles.gender,
        schoolName: studentProfiles.schoolName,
        section: studentProfiles.section,
        rollNumber: studentProfiles.rollNumber,
        parentUserId: parentDetails.userId,
        parentName: parentDetails.name,
        parentRelationship: parentDetails.relationship,
        parentEmail: parentDetails.email,
        parentMobile: parentDetails.mobile,
        parentAltContact: parentDetails.altContact,
        parentVerifiedAt: parentDetails.verifiedAt,
      })
      .from(studentProfiles)
      .innerJoin(user, eq(user.id, studentProfiles.userId))
      // Keep students whose class was soft-deleted; their class fields read null.
      .leftJoin(standards, and(eq(standards.id, studentProfiles.standardId), isNull(standards.deletedAt)))
      .leftJoin(parentDetails, eq(parentDetails.userId, user.id))
      .orderBy(asc(user.name));
  },
};
