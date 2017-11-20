const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) {
    /**
     * Cleanup after appearence is deleted
     */
    // exports.onMasterAppearanceDeleted = functions.database.ref('/appearances/master/{appearanceId}')
    // .onDelete(event => {

    //     const live =  `/appearances/live/${appearanceId}`; 
    //     admin.database().ref(live).remove(); 

    //     admin.database().ref("/pledges/")
    //         .orderByChild("userId")
    //         .equalTo(event.params.userId)
    //         .on("value")
    //         .then(function(snapshot) {
    //             snapshot.forEach(function(childSnapshot) {
    //                 childSnapshot.remove();
    //             });
    //         });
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

        return qAppearance.once('value')
            .then(function(snap) {
                var appearance = snap.val();

                //console.log('appearance: ' + appearance);
                return wrap_tokbox.createTokboxSession(snap, function(tokbox) {
                    qAppearance.child('tokbox').set(tokbox);
                    
                    res.status(200).send(tokbox);
                })
                .catch(function(err) {
                    console.error(err);
                    res.status(err.code || 500).send(err);
                });
            }).catch(function(err) {
                console.error(err);
                res.status(err.code || 500).send(err);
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

        const talentPledgeRef = admin.database().ref(`/pledges/talent/${talentId}/visitors/${visitorUserId}/${pledgeId}`); 
        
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
            
            const appearancePledgeRef = admin.database().ref(`/appearances/master/${appearanceId}/pledges/${pledgeId}`); 

            appearancePledgeRef.set(pledge)
            .then(function() {
                res.status(200).send(pledge);
            }).catch(function(err){
                console.error(err);
                res.status(200).send(err);
            });
            talentPledgeRef.set(pledge).catch(function(err){
                console.error(err);
                res.status(200).send(err);
            });;
        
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
    
                if (talent.nextAppearanceId) {
                    const appearancePledgeRef = admin.database().ref(`/appearances/master/${talent.nextAppearanceId}/pledges/${pledgeId}`); 
                    appearancePledgeRef.set(pledge)
                        .then(function() {
                            res.status(200).send(pledge);
                        })
                        .catch(function(err){
                            console.error(err);
                            res.status(err.code || 500).send(err);
                        });
                }
                talentPledgeRef.set(pledge)
                .catch(function(err) {
                    console.error(err);
                    res.status(err.code || 500).send(err);
                });
            }).catch(function(err) {
                console.error(err);
                res.status(err.code || 500).send(err);
            });
        }
    });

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