const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp(functions.config().firebase);

const visitsModule = require('./visit_events');
const messengerModule = require('./visit_messenger');


exports.onCreateUser = functions.auth.user().onCreate(messengerModule.addWelcomeMessages);

//exports.deleteOldLiveEvents = functions.database.ref('/events/live/{pushId}').onWrite(visitsModule.deleteOldLiveEvents);
exports.onCreateLiveEvent = functions.database.ref('/events/live/{talentId}').onWrite(visitsModule.onCreateLiveEvent);
exports.onCreateVisit = functions.database.ref('/events/live/{talentId}/visits/{visitId}').onWrite(visitsModule.onCreateVisit);


