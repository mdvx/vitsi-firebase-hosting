const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');

// exports.onAppearanceLive = functions.database.ref('/appearances/{appearanceId}/isLive').onWrite( event => {
//     //const isLiveSnap = event.data.current; 
//     const isLive = event.data.val();
//     const appearanceRef = event.data.ref.parent;
//     //console.log("appearanceRef.key: ", appearanceRef.key);

//     if (isLive) {
//         return appearanceRef.once('value').then( function(snap) {
//             //console.log("createTokboxSession: ", snap.val());
//             wrap_tokbox.createTokboxSession(snap);
//         });
//     } else {
//         //console.log("isLive: ", isLive);
//         wrap_tokbox.deleteTokboxSession(appearanceRef);
//     }
// });

// exports.onVisitCreate = functions.database.ref('/appearances/{appearanceId}/visits/{visitId}').onWrite(event => {
//   const visitSnap = event.data.current;
//   const visitData = visitSnap.val();
//   const appearanceId = event.appearanceId;
//   //const talentId = event.talentId;
//   const visitId = event.visitId;
//   const visitorId = visitData.visitId;

//   return functions.database.ref(event.data.ref.parent.parent).once('value').then( function(eventSnap) {
//     const talentId = eventSnap.val().talentId;
//     functions.database.ref(`/users/${talentId}`).once('value').then( function(talentSnap) {
//       notifications.notifyTalentOnline(talentSnap.val());
//     });
//   });
// });
    /**
     * When a call object is created in the database, a notification is sent to the visitor
     *   this is the dumb way to get calls working, callVisitor is prefered but does not work yet
     */
    // exports.onCallCreate = functions.database.ref('/call/{visitorId}').onCreate(event => {
    //     const callSnap = event.data.current;
    //     const callData = callSnap.val();
    //     const visitorId = event.data.key;
    //     console.log("visitorId: ", visitorId);
    //     const query = admin.database().ref(`/users/${visitorId}`); //.orderByChild('firebaseIdToken');

    //     return query.once('value').then(function(userSnap) {
    //         const user = userSnap.val();
    //         //console.log("user:", user.name);

    //         const token = user.firebaseIdToken;
    //         //console.log("token:", token);

    //         const payload = {
    //         data: callData,
    //         notification: {
    //             title: `${callData.talentDisplayName} is calling now...`,
    //             body: "for your pledged Visit",
    //         }
    //         };
    //         return admin.messaging().sendToDevice(token,payload)      
    //         .then(function (response) {
    //             callSnap.ref.remove();  // after sending the Notification, delete the call, we dont need it any more
    //         })
    //         .catch(function (error) {
    //             console.error("Error sending message (or deleting call): ", error);
    //         });
    //     });
    // });


