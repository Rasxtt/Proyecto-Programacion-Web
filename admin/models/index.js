// admin/models/index.js
// Relaciones entre los modelos, según docs/BD.puml.
import Role from './role.js';
import Career from './career.js';
import Interest from './interest.js';
import User from './user.js';
import UserInterest from './user_interest.js';
import PasswordReset from './password_reset.js';
import Category from './category.js';
import ClubStatus from './club_status.js';
import AdmissionType from './admission_type.js';
import SocialNetwork from './social_network.js';
import Club from './club.js';
import ClubImage from './club_image.js';
import ClubSocialLink from './club_social_link.js';
import RequestStatus from './request_status.js';
import MembershipStatus from './membership_status.js';
import MemberRole from './member_role.js';
import MembershipRequest from './membership_request.js';
import Membership from './membership.js';
import ActivityType from './activity_type.js';
import ActivityStatus from './activity_status.js';
import Activity from './activity.js';
import RegistrationStatus from './registration_status.js';
import Registration from './registration.js';
import AttendanceSheet from './attendance_sheet.js';
import Attendance from './attendance.js';
import Priority from './priority.js';
import Visibility from './visibility.js';
import Announcement from './announcement.js';
import Comment from './comment.js';

// ==========================================
// 1. HU-1 CUENTA Y ACCESO
// ==========================================

// Role -> Users (1:N)
Role.hasMany(User, { foreignKey: 'role_id', as: 'users' });
User.belongsTo(Role, { foreignKey: 'role_id', as: 'role' });

// Career -> Users (1:N)
Career.hasMany(User, { foreignKey: 'career_id', as: 'users' });
User.belongsTo(Career, { foreignKey: 'career_id', as: 'career' });

// User -> PasswordResets (1:N)
User.hasMany(PasswordReset, { foreignKey: 'user_id', as: 'password_resets' });
PasswordReset.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User -> UserInterest (1:N) e Interest -> UserInterest (1:N)
User.hasMany(UserInterest, { foreignKey: 'user_id', as: 'user_interests' });
UserInterest.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Interest.hasMany(UserInterest, { foreignKey: 'interest_id', as: 'user_interests' });
UserInterest.belongsTo(Interest, { foreignKey: 'interest_id', as: 'interest' });

// Multi-muchos entre User e Interest pasando por la tabla pivote
User.belongsToMany(Interest, {
  through: UserInterest,
  foreignKey: 'user_id',
  otherKey: 'interest_id',
  as: 'interests'
});
Interest.belongsToMany(User, {
  through: UserInterest,
  foreignKey: 'interest_id',
  otherKey: 'user_id',
  as: 'users'
});

// ==========================================
// 2. HU-2 PERFIL DEL CLUB
// ==========================================

// Category -> Clubs (1:N)
Category.hasMany(Club, { foreignKey: 'category_id', as: 'clubs' });
Club.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

// ClubStatus -> Clubs (1:N)
ClubStatus.hasMany(Club, { foreignKey: 'club_status_id', as: 'clubs' });
Club.belongsTo(ClubStatus, { foreignKey: 'club_status_id', as: 'status' });

// AdmissionType -> Clubs (1:N)
AdmissionType.hasMany(Club, { foreignKey: 'admission_type_id', as: 'clubs' });
Club.belongsTo(AdmissionType, { foreignKey: 'admission_type_id', as: 'admission_type' });

// User -> Clubs creados (1:N)
User.hasMany(Club, { foreignKey: 'created_by', as: 'created_clubs' });
Club.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Club -> ClubImages (1:N)
Club.hasMany(ClubImage, { foreignKey: 'club_id', as: 'images' });
ClubImage.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// Club -> ClubSocialLinks (1:N) y SocialNetwork -> ClubSocialLinks (1:N)
Club.hasMany(ClubSocialLink, { foreignKey: 'club_id', as: 'social_links' });
ClubSocialLink.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });
SocialNetwork.hasMany(ClubSocialLink, { foreignKey: 'social_network_id', as: 'club_links' });
ClubSocialLink.belongsTo(SocialNetwork, { foreignKey: 'social_network_id', as: 'social_network' });

// ==========================================
// 3. HU-3 DIRECTORIO Y MEMBRESÍAS
// ==========================================

// User -> MembershipRequests enviadas (1:N)
User.hasMany(MembershipRequest, { foreignKey: 'user_id', as: 'membership_requests' });
MembershipRequest.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Club -> MembershipRequests (1:N)
Club.hasMany(MembershipRequest, { foreignKey: 'club_id', as: 'membership_requests' });
MembershipRequest.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// RequestStatus -> MembershipRequests (1:N)
RequestStatus.hasMany(MembershipRequest, { foreignKey: 'request_status_id', as: 'membership_requests' });
MembershipRequest.belongsTo(RequestStatus, { foreignKey: 'request_status_id', as: 'status' });

// User (directiva) -> MembershipRequests resueltas (0..1:N)
User.hasMany(MembershipRequest, { foreignKey: 'resolved_by', as: 'resolved_requests' });
MembershipRequest.belongsTo(User, { foreignKey: 'resolved_by', as: 'resolver' });

// User -> Memberships (1:N)
User.hasMany(Membership, { foreignKey: 'user_id', as: 'memberships' });
Membership.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Club -> Memberships (1:N)
Club.hasMany(Membership, { foreignKey: 'club_id', as: 'memberships' });
Membership.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// MemberRole -> Memberships (1:N)
MemberRole.hasMany(Membership, { foreignKey: 'member_role_id', as: 'memberships' });
Membership.belongsTo(MemberRole, { foreignKey: 'member_role_id', as: 'member_role' });

// MembershipStatus -> Memberships (1:N)
MembershipStatus.hasMany(Membership, { foreignKey: 'membership_status_id', as: 'memberships' });
Membership.belongsTo(MembershipStatus, { foreignKey: 'membership_status_id', as: 'status' });

// User (directiva) -> Memberships retiradas (0..1:N)
User.hasMany(Membership, { foreignKey: 'removed_by', as: 'removed_memberships' });
Membership.belongsTo(User, { foreignKey: 'removed_by', as: 'remover' });

// Multi-muchos entre User y Club a través de las membresías
User.belongsToMany(Club, {
  through: Membership,
  foreignKey: 'user_id',
  otherKey: 'club_id',
  as: 'clubs'
});
Club.belongsToMany(User, {
  through: Membership,
  foreignKey: 'club_id',
  otherKey: 'user_id',
  as: 'members'
});

// ==========================================
// 4. HU-4 ACTIVIDADES
// ==========================================

// Club -> Activities (1:N)
Club.hasMany(Activity, { foreignKey: 'club_id', as: 'activities' });
Activity.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// ActivityType -> Activities (1:N)
ActivityType.hasMany(Activity, { foreignKey: 'activity_type_id', as: 'activities' });
Activity.belongsTo(ActivityType, { foreignKey: 'activity_type_id', as: 'type' });

// ActivityStatus -> Activities (1:N)
ActivityStatus.hasMany(Activity, { foreignKey: 'activity_status_id', as: 'activities' });
Activity.belongsTo(ActivityStatus, { foreignKey: 'activity_status_id', as: 'status' });

// User -> Activities creadas (1:N)
User.hasMany(Activity, { foreignKey: 'created_by', as: 'created_activities' });
Activity.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Activity -> Activities duplicadas (0..1:N, relación consigo misma)
Activity.hasMany(Activity, { foreignKey: 'source_activity_id', as: 'copies' });
Activity.belongsTo(Activity, { foreignKey: 'source_activity_id', as: 'source_activity' });

// ==========================================
// 5. HU-5 INSCRIPCIONES Y ASISTENCIA
// ==========================================

// User -> Registrations (1:N)
User.hasMany(Registration, { foreignKey: 'user_id', as: 'registrations' });
Registration.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Activity -> Registrations (1:N)
Activity.hasMany(Registration, { foreignKey: 'activity_id', as: 'registrations' });
Registration.belongsTo(Activity, { foreignKey: 'activity_id', as: 'activity' });

// RegistrationStatus -> Registrations (1:N)
RegistrationStatus.hasMany(Registration, { foreignKey: 'registration_status_id', as: 'registrations' });
Registration.belongsTo(RegistrationStatus, { foreignKey: 'registration_status_id', as: 'status' });

// Multi-muchos entre User y Activity a través de las inscripciones
User.belongsToMany(Activity, {
  through: Registration,
  foreignKey: 'user_id',
  otherKey: 'activity_id',
  as: 'registered_activities'
});
Activity.belongsToMany(User, {
  through: Registration,
  foreignKey: 'activity_id',
  otherKey: 'user_id',
  as: 'registered_users'
});

// Activity -> AttendanceSheet (1:0..1)
Activity.hasOne(AttendanceSheet, { foreignKey: 'activity_id', as: 'attendance_sheet' });
AttendanceSheet.belongsTo(Activity, { foreignKey: 'activity_id', as: 'activity' });

// User (directiva) -> AttendanceSheets cerradas (0..1:N)
User.hasMany(AttendanceSheet, { foreignKey: 'closed_by', as: 'closed_attendance_sheets' });
AttendanceSheet.belongsTo(User, { foreignKey: 'closed_by', as: 'closer' });

// Registration -> Attendance (1:0..1)
Registration.hasOne(Attendance, { foreignKey: 'registration_id', as: 'attendance' });
Attendance.belongsTo(Registration, { foreignKey: 'registration_id', as: 'registration' });

// User (directiva) -> Attendances marcadas (1:N)
User.hasMany(Attendance, { foreignKey: 'marked_by', as: 'marked_attendances' });
Attendance.belongsTo(User, { foreignKey: 'marked_by', as: 'marker' });

// ==========================================
// 6. HU-6 TABLÓN DEL CLUB
// ==========================================

// Club -> Announcements (1:N)
Club.hasMany(Announcement, { foreignKey: 'club_id', as: 'announcements' });
Announcement.belongsTo(Club, { foreignKey: 'club_id', as: 'club' });

// Priority -> Announcements (1:N)
Priority.hasMany(Announcement, { foreignKey: 'priority_id', as: 'announcements' });
Announcement.belongsTo(Priority, { foreignKey: 'priority_id', as: 'priority' });

// Visibility -> Announcements (1:N)
Visibility.hasMany(Announcement, { foreignKey: 'visibility_id', as: 'announcements' });
Announcement.belongsTo(Visibility, { foreignKey: 'visibility_id', as: 'visibility' });

// User -> Announcements publicados (1:N)
User.hasMany(Announcement, { foreignKey: 'author_id', as: 'announcements' });
Announcement.belongsTo(User, { foreignKey: 'author_id', as: 'author' });

// Announcement -> Comments (1:N)
Announcement.hasMany(Comment, { foreignKey: 'announcement_id', as: 'comments' });
Comment.belongsTo(Announcement, { foreignKey: 'announcement_id', as: 'announcement' });

// User -> Comments (1:N)
User.hasMany(Comment, { foreignKey: 'user_id', as: 'comments' });
Comment.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Exportar todos los modelos vinculados
export {
  Role,
  Career,
  Interest,
  User,
  UserInterest,
  PasswordReset,
  Category,
  ClubStatus,
  AdmissionType,
  SocialNetwork,
  Club,
  ClubImage,
  ClubSocialLink,
  RequestStatus,
  MembershipStatus,
  MemberRole,
  MembershipRequest,
  Membership,
  ActivityType,
  ActivityStatus,
  Activity,
  RegistrationStatus,
  Registration,
  AttendanceSheet,
  Attendance,
  Priority,
  Visibility,
  Announcement,
  Comment,
};
