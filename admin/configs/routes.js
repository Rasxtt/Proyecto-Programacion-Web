// admin/configs/routes.js
import { Router } from 'express';
import * as admins from '../controllers/admin_controllers.js';
import * as carrers from '../controllers/carrer_controllers.js';
import * as directiva from '../controllers/directiva_controllers.js';
import * as nationApis from '../apis/nations_apis.js';
import * as visitante from '../controllers/visitante_controllers.js';
import * as estudiante from '../controllers/estudiante_controllers.js';
import * as catalogApis from '../apis/catalogs_apis.js';
import * as clubApis from '../apis/clubs_apis.js';
import * as membershipApis from '../apis/memberships_apis.js';
import * as activityApis from '../apis/activities_apis.js';
import * as registrationApis from '../apis/registrations_apis.js';
import * as announcementApis from '../apis/announcements_apis.js';
import { redirectIfAuthenticated, requireAuth,soloDirectiva, soloEstudiante } from '../../configs/middlewares.js'; 

// Las vistas de estudiante requieren sesión (estudiante o directiva) y las de directiva solo rol directiva.
// Las rutas /visitante/* siguen siendo públicas.

const router = Router();

// react views
router.get('/admin', requireAuth, admins.home);
router.get('/admin/players', requireAuth, admins.home);
router.get('/admin/teams', requireAuth, admins.home);
router.get('/admin/leagues', requireAuth, admins.home);
router.get('/admin/nations', requireAuth, admins.home);
router.get('/admin/catalogs', requireAuth, admins.home);
// api nations
router.get('/api/v1/nations', nationApis.listNations);
router.get('/api/v1/nations/:id', nationApis.getNationById);
router.post('/api/v1/nations', nationApis.createNation);
router.put('/api/v1/nations/:id', nationApis.updateNation);
router.delete('/api/v1/nations/:id', nationApis.deleteNation);
// api catálogos (listas de los formularios)
router.get('/api/v1/catalogs', catalogApis.listCatalogs);

// api HU-2 clubes (y directorio de la HU-3)
router.get('/api/v1/clubs', clubApis.listClubs);
router.get('/api/v1/clubs/managed', clubApis.listManagedClubs);
router.post('/api/v1/clubs', clubApis.createClub);
router.get('/api/v1/clubs/:slug', clubApis.getClubBySlug);
router.put('/api/v1/clubs/:slug', clubApis.updateClub);
router.put('/api/v1/clubs/:slug/admission', clubApis.updateClubAdmission);
router.put('/api/v1/clubs/:slug/images', clubApis.updateClubImages);
router.delete('/api/v1/clubs/:slug', clubApis.deleteClub);

// api HU-3 membresías y solicitudes
router.get('/api/v1/memberships/me', membershipApis.listMyClubs);
router.delete('/api/v1/memberships/:id', membershipApis.leaveClub);
router.put('/api/v1/memberships/:id/role', membershipApis.changeMemberRole);
router.put('/api/v1/memberships/:id/remove', membershipApis.removeMember);
router.get('/api/v1/clubs/:slug/members', membershipApis.listClubMembers);
router.get('/api/v1/clubs/:slug/requests', membershipApis.listClubRequests);
router.post('/api/v1/clubs/:slug/requests', membershipApis.createRequest);
router.put('/api/v1/clubs/:slug/requests/approve', membershipApis.approveRequests);
router.put('/api/v1/clubs/:slug/requests/reject', membershipApis.rejectRequests);
router.delete('/api/v1/requests/:id', membershipApis.withdrawRequest);

// api HU-4 actividades
router.get('/api/v1/activities', activityApis.listActivities);
router.get('/api/v1/activities/:id', activityApis.getActivityById);
router.post('/api/v1/activities', activityApis.createActivity);
router.put('/api/v1/activities/:id', activityApis.updateActivity);
router.delete('/api/v1/activities/:id', activityApis.deleteActivity);
router.post('/api/v1/activities/:id/duplicate', activityApis.duplicateActivity);

// api HU-5 inscripciones y asistencia
router.get('/api/v1/registrations/me', registrationApis.listMyRegistrations);
router.post('/api/v1/activities/:id/registrations', registrationApis.createRegistration);
router.put('/api/v1/registrations/:id/cancel', registrationApis.cancelRegistration);
router.get('/api/v1/activities/:id/registrations', registrationApis.listActivityRegistrations);
router.get('/api/v1/activities/:id/attendance', registrationApis.getAttendance);
router.put('/api/v1/activities/:id/attendance', registrationApis.saveAttendance);
router.put('/api/v1/activities/:id/attendance/close', registrationApis.closeAttendance);

// api HU-6 tablón del club
router.get('/api/v1/clubs/:slug/board', announcementApis.getBoard);
router.get('/api/v1/clubs/:slug/announcements/public', announcementApis.listPublicAnnouncements);
router.post('/api/v1/clubs/:slug/announcements', announcementApis.createAnnouncement);
router.put('/api/v1/announcements/:id', announcementApis.updateAnnouncement);
router.delete('/api/v1/announcements/:id', announcementApis.deleteAnnouncement);
router.post('/api/v1/announcements/:id/comments', announcementApis.createComment);
router.put('/api/v1/comments/:id', announcementApis.updateComment);
router.delete('/api/v1/comments/:id', announcementApis.deleteComment);

// carrers
router.get('/admin/carrers', carrers.home);
router.get('/directiva', soloDirectiva, directiva.home);
router.get('/visitante', visitante.home);
router.get('/estudiante', soloEstudiante, estudiante.home);
router.get('/directorio', soloEstudiante, estudiante.home);
router.get('/mis-clubes', soloEstudiante, estudiante.home);
// h5 - desarrollo de accesos directos y recargas de las vistas React del estudiante.
router.get('/inscripciones', soloEstudiante, estudiante.home);
router.get('/mis-inscripciones', soloEstudiante, estudiante.home);
router.get('/actividades/:actividadId/inscripcion', soloEstudiante, estudiante.home);
router.get('/directiva/club/:id/solicitudes', soloDirectiva, directiva.home);
router.get('/directiva/club/:id/miembros', soloDirectiva, directiva.home);

router.get('/directiva/club/:id/actividades/:actividadId/inscritos', soloDirectiva, directiva.home);
router.get('/directiva/club/:id/actividades/:actividadId/asistencia', soloDirectiva, directiva.home);


// HU4: cada ruta de React tiene una entrada EJS para enlaces directos y recargas.
router.get('/directiva/mis-clubes', soloDirectiva, directiva.home);
router.get('/directiva/club/:id', soloDirectiva, directiva.home);
router.get('/directiva/clubes/:id', soloDirectiva, directiva.home);
router.get('/directiva/registrar-club', soloDirectiva, directiva.home);
router.get('/directiva/club/:id/actividades', soloDirectiva, directiva.home);
router.get('/directiva/club/:id/actividades/nueva', soloDirectiva, directiva.home);
router.get('/directiva/club/:id/actividades/:actividadId/editar', soloDirectiva, directiva.home);
router.get('/directiva/cartelera', soloDirectiva, directiva.home);
router.get('/directiva/actividades/:actividadId', soloDirectiva, directiva.home);
router.get('/cartelera', soloEstudiante, estudiante.home);
router.get('/actividades/:actividadId', soloEstudiante, estudiante.home);
router.get('/visitante/cartelera', visitante.home);
router.get('/visitante/actividades/:actividadId', visitante.home);
router.get('/visitante/clubes/:id', visitante.home);
router.get('/visitante/directorio', visitante.home);
router.get('/clubes/:id', soloEstudiante, estudiante.home);

// HU6 - tablón del club: entradas EJS para enlaces directos y recargas de las vistas React.
router.get('/clubes/:id/tablon', soloEstudiante, estudiante.home);
router.get('/clubes/:id/tablon/:anuncioId', soloEstudiante, estudiante.home);
router.get('/directiva/club/:id/tablon', soloDirectiva, directiva.home);
router.get('/directiva/club/:id/tablon/:anuncioId', soloDirectiva, directiva.home);
export default router;
