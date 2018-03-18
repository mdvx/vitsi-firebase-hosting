const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp(functions.config().firebase);

require('./src/vitsi_monitoring.js')(exports);
require('./src/vitsi_appearances.js')(exports);
require('./src/vitsi_messenger.js')(exports);
require('./src/vitsi_likes.js')(exports);
require('./src/vitsi_maintenance.js')(exports);
require('./src/vitsi_app_indexing.js')(exports);
require('./src/vitsi_pledge.js')(exports);
require('./src/vitsi_talent.js')(exports);

//exports.onCreateUser = functions.auth.user().onCreate(messengerModule.addWelcomeMessages);
//exports.deleteOldLiveEvents = functions.database.ref('/events/live/{pushId}').onWrite(visitsModule.deleteOldLiveEvents);
//exports.onEventCreate = functions.database.ref('/events/{eventId}').onWrite(eventsModule.onEventCreate);
//exports.onEventLive = functions.database.ref('/events/{eventId}/isLive').onWrite(eventsModule.onEventLive);

//exports.onCreateVisit = functions.database.ref('/events/live/{talentId}/visits/{visitId}').onWrite(eventsModule.onCreateVisit);

// https://stackoverflow.com/questions/42751074/how-to-protect-firebase-cloud-function-http-endpoint-to-allow-only-firebase-auth
