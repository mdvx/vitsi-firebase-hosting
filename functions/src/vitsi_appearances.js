const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) {
    exports.createTokboxSession = functions.https.onRequest((req, res) => {
        const appearanceId = req.query.appearanceId;
        if (appearanceId == null) {
            console.error("appearanceId null");
            res.status(500).send("appearanceId null");
            return;
        }
        //console.log("appearanceId:", appearanceId);
        
        const masterAppearanceRef = admin.database().ref(`/appearances/master/${appearanceId}`);

        return masterAppearanceRef.once('value')
            .then(function(appearanceSnap) {
                if (appearanceSnap.exists()) {
                    wrap_tokbox.createSession(appearanceSnap.val(), function(tokbox) {
                        console.log(`createTokboxSession.createSession: ${appearanceId} => ${tokbox.sessionId}`);

                        //admin.database().ref(`/tokbox/${appearanceId}`).set(tokbox);
                        //admin.database().ref(`/appearances/sessions/${tokbox.sessionId}`).set(appearanceId);  // TODO: remove this
                        masterAppearanceRef.child(`tokboxSessionId`).set(tokbox.sessionId);
                        masterAppearanceRef.child(`tokbox/${tokbox.sessionId}`).set(tokbox);

                        res.status(200).send(tokbox);
                    });
                } else {
                    console.error("master appearance missing");
                    res.status(500).send("master appearance missing");
                }
            })
            .catch(function(err) {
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
        const visitorId = req.query.userId;
        const pledgeId = req.query.pledgeId;
        const talentId = req.query.talentId;
        var appearanceId = req.query.appearanceId;
        
        const masterPledgeRef = admin.database().ref(`/pledges/master/${pledgeId}`); 
        const talentPledgeRef = admin.database().ref(`/pledges/talent/${talentId}/${pledgeId}`); 
        const visitorPledgeRef = admin.database().ref(`/pledges/visitor/${visitorId}/${pledgeId}`); 

        var pledge = {
            id: pledgeId,
            created: admin.database.ServerValue.TIMESTAMP,
            talentId: talentId,
            visitorId: visitorId,
            visitorName: req.query.visitorName,
            visitorImageUrl: req.query.visitorImageUrl
        };

        talentPledgeRef.set(true);
        visitorPledgeRef.set(true);
        masterPledgeRef.set(pledge)
            .then(function() {
                res.status(200).send(pledge);
            }).catch(function(err){
                console.error(err);
                res.status(err.code || 500).send(err);
            });        

        // if (appearanceId) {
        //     const appearancePledgeRef = admin.database().ref(`/appearances/master/${appearanceId}/pledges/${pledgeId}`); 
        //     var pledge = {
        //         id: pledgeId,
        //         created: admin.database.ServerValue.TIMESTAMP,
        //         talentId: talentId,
        //         appearanceId: appearanceId,
        //         visitorId: userId,
        //         visitorName: req.query.visitorName,
        //         visitorImageUrl: req.query.visitorImageUrl
        //         // talentId: talentId,
        //         // talentDisplayName: req.query.talentName,
        //         // talentImageUrl: req.query.talentImageUrl
        //     };

        //     appearancePledgeRef.set(pledge)
        //         .then(function() {
        //             res.status(200).send(pledge);
        //         }).catch(function(err){
        //             console.error(err);
        //             res.status(err.code || 500).send(err);
        //         });

        //     talentPledgeRef.set(pledge).catch(function(err){
        //         console.error(err);
        //         res.status(200).send(err);
        //     });;
        
        // } else {
        //     const qTalent = admin.database().ref(`/talent/${talentId}`); 
            
        //     return qTalent.once('value').then(function(snap) {
        //         var talent = snap.val();
                
        //         appearanceId = talent.nextAppearanceId;

        //         var pledge = {
        //             id: pledgeId,
        //             created: admin.database.ServerValue.TIMESTAMP,
        //             appearanceId: appearanceId,
        //             talentId: talentId,
        //             visitorId: userId,
        //             visitorName: req.query.visitorName,
        //             visitorImageUrl: req.query.visitorImageUrl
        //             // talentDisplayName: talent.name,
        //             // talentImageUrl: talent.imageUrl
        //         };
    
        //         if (talent.nextAppearanceId) {
        //             const appearancePledgeRef = admin.database().ref(`/appearances/master/${appearanceId}/pledges/${pledgeId}`); 
        //             appearancePledgeRef.set(pledge)
        //                 .then(function() {
        //                     res.status(200).send(pledge);
        //                 })
        //                 .catch(function(err){
        //                     console.error(err);
        //                     res.status(err.code || 500).send(err);
        //                 });
        //         }
        //         talentPledgeRef.set(pledge)
        //         .catch(function(err) {
        //             console.error(err);
        //             res.status(err.code || 500).send(err);
        //         });
        //     }).catch(function(err) {
        //         console.error(err);
        //         res.status(err.code || 500).send(err);
        //     });
        // }
    });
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
    // exports.presentAppearance = functions.https.onRequest((req, res) => {
    //     const appearanceId = req.query.appearanceId;
    //     if (appearanceId == null) {
    //         res.status(500).send("appearanceId null");
    //         return;
    //     }
    //     console.log("appearanceId:", appearanceId);
    //     const masterAppearanceRef = admin.database().ref(`/appearances/master/${appearanceId}`); 
    //     const liveAppearanceRef = admin.database().ref(`/appearances/live/${appearanceId}`); 

    //     return masterAppearanceRef.once('value')
    //         .then(function(snap) {
    //             var masterAppearance = snap.val();
    //             liveAppearanceRef.set(true);  // copy master appearance to live appearance
    //             res.status(200).send(masterAppearance);

    //         }).catch(function(err) {
    //             console.error(err);
    //             res.status(err.code || 500).send(err);
    //         });
    // });

    /**
     * This HTTPS request sends a notification to the visitor when the talent is calling
     *   The users firebaseIdToken is retrived from the user tree and the notifications is built and sent
     * This is NONE-Functional so callCreate is used instead - these needs to be moved to XMPP
     * @returns error object or message objevt back to talent persenter
     */
    exports.talentCallVisitor = functions.https.onRequest((req, res) => {
        const visitorId = req.query.visitorId;
        const ttl = (req.query.ttl || 30)/1000;
        const query = admin.database().ref(`/users/${visitorId}`); //.orderByChild('firebaseIdToken');

        return query.once('value').then(function(visitorSnap) {
            const visitor = visitorSnap.val();  

            const payload = {
                data: { 
                    action: req.query.action, // "talent_call_pledge",
                    visitorId: visitorId,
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
                timeToLive: ttl  // seconds
            };
            
            return admin.messaging().sendToDevice( visitor.firebaseIdToken, payload, options)
                .then(function (response) {
                    console.log("Successfully sent message:", response);
                    res.status(200).send(response);
                })
                .catch(function (err) {
                    console.error("Error sending message:", err);
                    res.status(err.code || 500).send(err);
                });
        }).catch(function(err) {
            console.error(err.message);
            res.status(err.code || 500).send(err);
        });
    });
    exports.talentEndCall = functions.https.onRequest((req, res) => {
        const visitorId = req.query.visitorId;
        const ttl = (req.query.ttl || 30)/1000;
        const query = admin.database().ref(`/users/${visitorId}`); //.orderByChild('firebaseIdToken');

        return query.once('value').then(function(visitorSnap) {
            const visitor = visitorSnap.val();

            const payload = {
                data: { 
                    action: req.query.action,  // talent_end_call
                    visitorId: visitorId,
                    appearanceId: req.query.appearanceId,
                    sessionId: req.query.sessionId,
                    talentId: req.query.talentId,
                    talentDisplayName: req.query.talentDisplayName
                },
                // notification: {
                //     title: `${req.query.talentDisplayName} hung up`,
                //     body: "for your pledged Visit",
                //     tag: req.query.talentId,    // on android, replaces existing notifications from this talent
                // }
            };
            //console.log(payload);
            
            var options = {
                priority: "high",
                timeToLive: ttl  // seconds
            };
            
            return admin.messaging().sendToDevice( visitor.firebaseIdToken, payload, options)      
                .then(function (response) {
                    console.log("Successfully sent message:", response);
                    res.status(200).send(response);
                })
                .catch(function (err) {
                    console.error("Error sending message:", err);
                    res.status(err.code || 500).send(err);
                });
        }).catch(function(err) {
            console.error(err.message);
            res.status(err.code || 500).send(err);
        });
    });
}