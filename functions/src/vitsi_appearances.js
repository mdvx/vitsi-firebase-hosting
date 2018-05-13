const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');
const moment = require('moment');

module.exports = function(exports) {
    exports.tokboxCreateSession = functions.https.onRequest((req, res) => {
        const appearanceId = req.query.appearanceId;
        if (appearanceId == null) {
            console.error(new Error("appearanceId null"));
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
                    const userId = req.query.userId;

                    console.error(new Error(`master appearance missing, setting to null for ${userId}`), appearanceId);

                    admin.database.ref(`/users/${userId}/nextAppearanceId`).set(null);

                    res.status(500).send(`master appearance missing: ${appearanceId}, setting to null for ${userId}`);
                }
            })
            .catch(function(err) {
                console.error(new Error(err.message),err);
                res.status(err.code || 500).send(err);
            });
    });
    /**
     * Cleanup after appearence is deleted
     */
    exports.appearanceOnCreate = functions.database.ref('/appearances/master/{appearanceId}')
    .onCreate(event => {
        const appearance = event.data.val();

        var start = moment(appearance.startTimeStamp).utc();
        var now = moment().utc();
        var diff = now.diff(start,"minutes");

        if (Math.abs(diff) < 5 ) {
            console.log("within window to create tokbox session: " + diff);

            wrap_tokbox.createSession(appearance, function(tokbox) {
                console.log(`createTokboxSession.createSession: ${appearanceId} => ${tokbox.sessionId}`);

                //admin.database().ref(`/tokbox/${appearanceId}`).set(tokbox);
                //admin.database().ref(`/appearances/sessions/${tokbox.sessionId}`).set(appearanceId);  // TODO: remove this
                event.data.ref.child(`tokboxSessionId`).set(tokbox.sessionId);
                return event.data.ref.child(`tokbox/${tokbox.sessionId}`).set(tokbox);
            });
            return true;
        } else {
            console.log(`outside window to create tokbox session: ${start} - ${now} => ${diff}`);
            return false;
        }
    });
    exports.appearanceOnDelete = functions.database.ref('/appearances/master/{appearanceId}')
    .onDelete(event => {
        const live = `/appearances/live/${event.params.appearanceId}`; 
        
        return admin.database().ref(live).remove(); 

        // admin.database().ref("/pledges/")
        //     .orderByChild("userId")
        //     .equalTo(event.params.userId)
        //     .on("value")
        //     .then(function(snapshot) {
        //         snapshot.forEach(function(childSnapshot) {
        //             childSnapshot.remove();
        //         });
        //     });
    });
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
        const q = req.query;
        const ref = admin.database().ref(`/users/${q.visitorId}`);

        return ref.once('value').then(function(visitorSnap) {
            const visitor = visitorSnap.val();  
            
            var title = `Calling ${visitor.name}`;
            var body = `For your pledge with ${q.talentDisplayName}`;

            const message = {
                token: visitor.firebaseIdToken,
                data: { 
                    action: q.action, // "talent_call_pledge",
                    visitorId: q.visitorId,
                    visitorName: visitor.name,
                    visitorImageUrl: visitor.uploadedImageUrl || visitor.imageUrl,
                    talentId: q.talentId,
                    talentDisplayName: q.talentDisplayName,
                    talentImageUrl: q.talentImageUrl,
                    appearanceId: q.appearanceId,
                    tokboxSessionId: q.tokboxSessionId,
                    tokboxSessionToken: q.tokboxSessionToken,
                },
                notification: {
                    title: title,
                    body: body,
                },
                android: {
                    ttl: 30000,
                    notification: {
                        tag: q.talentId,   // on android, replaces existing notifications from this talent
                        icon: q.talentImageUrl,
                        color: '#ffc107'
                    },
                },
                apns: {},  // for apple
                webpush: {}  // for web
            };

            console.log(message);
            return admin.messaging().send( message)
                .then(function (response) {
                    //console.log("Successfully sent message:", response);
                    res.status(200).send(response);
                })
                .catch(function (err) {
                    console.error(err);
                    console.log(q);
                    res.status(err.code || 500).send(err);
                });
        }).catch(function(err) {
            console.error(err);
            console.log(q);
            res.status(err.code || 500).send(err);
        });
    });
    exports.talentEndCall = functions.https.onRequest((req, res) => {
        const visitorId = req.query.visitorId;
        const ttl = (req.query.ttl/1000 || 30);
        const query = admin.database().ref(`/users/${visitorId}`); //.orderByChild('firebaseIdToken');

        // console.log("sessionId: " + req.query.sessionId);

        return query.once('value').then(function(visitorSnap) {
            const visitor = visitorSnap.val();

            const payload = {
                data: { 
                    action: req.query.action,  // talent_end_call
                    visitorId: visitorId,
                    appearanceId: req.query.appearanceId,
                    sessionId: req.query.sessionId,
                    talentId: req.query.talentId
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
                    // console.log("Successfully sent message:", response);
                    res.status(200).send(response);
                })
                .catch(function (err) {
                    console.error(err.message);
                    res.status(500).send(err);
                });
        }).catch(function(err) {
            console.error(err.message);
            res.status(500).send(err);
        });
    });
};