const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) {
//   exports.onAppearanceCreate = functions.database.ref('/appearances/{appearanceId}').onCreate(event => {
//     const liveEventSnap = event.data.current;

//     // if (liveEventSnap.hasChild('isLive')) {
//     //   if (!liveEventSnap.hasChild('tokbox')) {  // avoid recursive call
//     //     return wrap_tokbox.createTokboxSession(liveEventSnap);
//     //   }    
//     // }
//   });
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
   /**
   * This HTTPS request create a tokbox session and token for an appearance,
   *   it replaces onAppearanceLive
   */
    exports.createAppearanceSession = functions.https.onRequest((req, res) => {
        const appearanceId = req.query.appearanceId;
        if (appearanceId == null) {
            res.status(500).send("appearanceId null");
            return;
        }
        console.log("appearanceId:", appearanceId);
        const qAppearance = admin.database().ref(`/appearances/live/${appearanceId}`); 

        return qAppearance.once('value').then(function(snap) {
            var appearance = snap.val();

            //console.log('appearance: ' + appearance);
            return wrap_tokbox.createTokboxSession(snap, function(tokbox) {
                qAppearance.child('tokbox').set(tokbox);
                
                res.status(200).send(tokbox);
            }).catch(function(err) {
                console.error(err.message);
                res.status(err.code || 500).send(err.message);
            });
        }).catch(function(err) {
            console.error(err.message);
            res.status(err.code || 500).send(err.message);
        });
    });

    /**
     * request params
     *   pledgeId
     *   talentId
     *   userId
     *   visitorName
     *   visitorImageUrl
     *   appearanceId  (optional)
     */
    exports.createPledge = functions.https.onRequest((req, res) => {
        const visitorUserId = req.query.userId;
        const pledgeId = req.query.pledgeId;
        const talentId = req.query.talentId;

        var talentPledge =`/pledges/talent/${talentId}/visitors/${visitorUserId}/${pledgeId}`; 
        
        if (req.query.appearanceId) {
            var appearanceId = req.query.appearanceId;
            var pledge = {
                id: pledgeId,
                created: admin.database.ServerValue.TIMESTAMP,
                appearanceId: req.query.appearanceId,
                visitorUserId: visitorUserId,
                visitorName: req.query.visitorName,
                visitorImageUrl: req.query.visitorImageUrl,
                talentId: talentId,
                talentDisplayName: req.query.talentName,
                talentImageUrl: req.query.talentImageUrl
            };
            
            const master =  `/appearances/master/${appearanceId}/pledges/${pledgeId}`; 
            const masterRef = admin.database().ref(master); 

            var multi = {};
            multi[master] = pledge;
            multi[talentPledge] = pledge;
            
            masterPledgeRef.set(multi).then(function (response) {
                res.status(200).send(pledge);
            })            
            .catch(function(err) {
                console.error(err.message);
                res.status(err.code || 500).send(err.message);
            });
        
        } else {
            const qTalent = admin.database().ref(`/talent/${talentId}`); 
            
            return qTalent.once('value').then(function(snap) {
                var talent = snap.val();
                
                var pledge = {
                    id: pledgeId,
                    created: admin.database.ServerValue.TIMESTAMP,
                    appearanceId: talent.nextAppearanceId,
                    visitorUserId: visitorUserId,
                    visitorName: req.query.visitorName,
                    visitorImageUrl: req.query.visitorImageUrl,
                    talentId: talentId,
                    talentDisplayName: talent.name,
                    talentImageUrl: talent.imageUrl
                };

                var multi = {};
    
                if (talent.nextAppearanceId) {
                    const appearancePledgeRef = admin.database().ref(`/appearances/master/${talent.nextAppearanceId}/pledges/${pledgeId}`); 
                    appearancePledgeRef.set(pledge);
                }
                talentPledgeRef.set(pledge).then(function (response) {
                    res.status(200).send(pledge);
                })            
                .catch(function(err) {
                    console.error(err.message);
                    res.status(err.code || 500).send(err.message);
                });
            })
            .catch(function(err) {
                console.error(err.message);
                res.status(err.code || 500).send(err.message);
            });
        }
    });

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

    /**
     * Cleanup after appearence is deleted
     */
    // exports.onAppearanceDeleted = functions.database.ref('/appearances/{appearanceId}')
    // .onDelete(event => {
    //   // Remove all posts from that user
    //   event.data.adminRef.getRoot().ref("/pledges/")
    //       .orderByChild("userId")
    //       .equalTo(event.params.userId)
    //       .on("value")
    //       .then(function(snapshot) {
    //           snapshot.forEach(function(childSnapshot) {
    //               childSnapshot.remove();
    //           });
    //       });
    // });
    /**
     * Function to delete appearances that are old - NOT USED
     */
    exports.deleteOldAppearances =event => {
        var ref = event.data.ref.parent; // reference to the items
        var now = Date.now();
        var cutoff = now - 1 * 60 * 60 * 1000;
        var oldItemsQuery = ref.orderByChild('created').endAt(cutoff);
        return oldItemsQuery.once('value', function(snapshot) {
            // create a map with all children that need to be removed
            var updates = {};
            snapshot.forEach(function(child) {
                updates[child.key] = null
            });
            // execute all updates in one go and return the result to end the function
            return ref.update(updates);
        });
    };
    /**
     * This HTTPS request sends a notification to the visitor when the talent is calling
     *   The users firebaseIdToken is retrived from the user tree and the notifications is built and sent
     * This is NONE-Functional so callCreate is used instead - these needs to be moved to XMPP
     */
    exports.callVisitor = functions.https.onRequest((req, res) => {
        const visitorId = req.query.userId;
        // console.log("visitorId:", req.query);
        const query = admin.database().ref(`/users/${visitorId}`); //.orderByChild('firebaseIdToken');

        return query.once('value').then(function(userSnap) {
            const user = userSnap.val();
            // console.log("user:", user.name);

            const token = user.firebaseIdToken;
            //console.log("token:", token);

            const payload = {
                data: { 
                    action: req.query.action,
                    //visitorId: req.query.userId,
                    appearanceId: req.query.appearanceId,
                    sessionId: req.query.sessionId,
                    token: req.query.token,
                    talentId: req.query.talentId,
                    talentDisplayName: req.query.talentDisplayName,
                },
                // notification: {
                //     title: `${req.query.talentDisplayName} is calling now...`,
                //     body: "for your pledged Visit",
                //     tag: req.query.talentId,   // on android, replaces existing notifications from this talent
                // }
            };            

            var options = {
                priority: "high",
                timeToLive: 30  // seconds
            };

            return admin.messaging().sendToDevice( token, payload, options)
                .then(function (response) {
                    //console.log("Successfully sent message:", response);
                    res.status(200).send(response);
                })
                .catch(function (err) {
                    console.error("Error sending message:", err);
                    res.status(err.code || 500).send(err.message);
                });
        }).catch(function(err) {
            console.error(err.message);
            res.status(err.code || 500).send(err.message);
        });
    });
    exports.endCallVisitor = functions.https.onRequest((req, res) => {
        const visitorId = req.query.userId;
        // console.log("visitorId:", req.query);
        const query = admin.database().ref(`/users/${visitorId}`); //.orderByChild('firebaseIdToken');

        return query.once('value').then(function(userSnap) {
            const user = userSnap.val();
            // console.log("user:", user.name);

            const token = user.firebaseIdToken;
            //console.log("token:", token);

            const payload = {
                data: { 
                    action: req.query.action,
                    appearanceId: req.query.appearanceId,
                    sessionId: req.query.sessionId,
                    // talentId: req.query.talentId,
                    // talentDisplayName: req.query.talentDisplayName
                },
                // notification: {
                //     title: `${req.query.talentDisplayName} hung up`,
                //     body: "for your pledged Visit",
                //     tag: req.query.talentId,    // on android, replaces existing notifications from this talent
                // }
            };

            var options = {
                priority: "high",
                timeToLive: 30  // seconds
            };

            return admin.messaging().sendToDevice( token, payload, options)      
                .then(function (response) {
                    //console.log("Successfully sent message:", response);
                    res.status(200).send(response);
                })
                .catch(function (err) {
                    console.error("Error sending message:", err);
                    res.status(err.code || 500).send(err.message);
                });
        }).catch(function(err) {
            console.error(err.message);
            res.status(err.code || 500).send(err.message);
        });
    });
}