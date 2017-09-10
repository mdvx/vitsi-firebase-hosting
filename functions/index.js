const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp(functions.config().firebase);

const eventsModule = require('./src/visit_events');
const messengerModule = require('./src/visit_messenger');


exports.onCreateUser = functions.auth.user().onCreate(messengerModule.addWelcomeMessages);

//exports.deleteOldLiveEvents = functions.database.ref('/events/live/{pushId}').onWrite(visitsModule.deleteOldLiveEvents);
exports.onCreateLiveEvent = functions.database.ref('/events/live/{talentId}').onCreate(eventsModule.onCreateLiveEvent);
exports.onCreateVisit = functions.database.ref('/events/live/{talentId}/visits/{visitId}').onWrite(eventsModule.onCreateVisit);


