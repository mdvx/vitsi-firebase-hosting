const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) { 
    exports.pledgeOnCreated = functions.database.ref('/pledges/master/{pledgeId}')
        .onCreate(event => {
            const pledge = event.data.val();
            const pledgeId = event.params.pledgeId;

            const queryTalentUser = admin.database().ref(`/users/${pledge.talentId}`); 
            // load the talent's user
            return queryTalentUser.once('value').then(function(userSnap) {
                const talentUser = userSnap.val();
                // const payload = {
                //     data: { 
                //         action: "visitor_pledged_notif",  
                //         pledgeId: pledgeId,
                //         visitorId: pledge.visitorId,
                //         visitorName: pledge.visitorName,
                //         visitorImageUrl: pledge.visitorImageUrl
                //     },
                //     notification: {
                //         title: `Pledge from ${pledge.visitorName}`,
                //         body: `Hi ${talentUser.name}, you have received a new pledge`,   // talent's real name
                //         tag: "pledges",    // on android, replaces existing notifications
                //         icon:  pledge.visitorImageUrl,
                //         largeIcon:  pledge.visitorImageUrl
                //     }
                // };

                var title = `Pledge from ${pledge.visitorName}`;
                var body = `Hi ${talentUser.name}, you have received a pledge, tap to present`;

                const message = {
                    token: talentUser.firebaseIdToken,
                    data: { 
                        action: "visitor_pledged_notif",  
                        pledgeId: pledgeId,
                        visitorId: pledge.visitorId,
                        visitorName: pledge.visitorName,
                        visitorImageUrl: pledge.visitorImageUrl
                    },
                    notification: {
                        title: title,
                        body: body,   // talent's real name
                    },
                    android: {
                        // ttl: 30 * 1000,
                        // priority: 'normal', or 'high'
                        notification: {
                            // title: title,
                            // body: body,   // talent's real name
                            tag: "pledges",    // on android, replaces existing notifications
                            // icon:  pledge.visitorImageUrl,
                            // largeIcon:  pledge.visitorImageUrl,
                            color: '#ffc107'
                        },
                    },
                    apns: {},  // for apple
                    webpush: {}  // for web
                };
                //console.log(payload);
                
                var options = { 
                    // priority: "normal",
                    // timeToLive: 300  // seconds
                };
                
                // return admin.messaging().sendToDevice( talentUser.firebaseIdToken, payload, options)      
                return admin.messaging().send( message)      
                    .then(function (response) {
                        console.log("Successfully sent message:", response);
                    })
                    .catch(function (err) {
                        console.error(err);
                    });
            }).catch(function(err) {
                console.error(err);
            });
    });
    /**
     * Not currently used
     * request params
     *   pledgeId
     *   talentId
     *   userId
     *   visitorName
     *   visitorImageUrl
     *   appearanceId  (optional)
     */
    exports.pledgeCreate = functions.https.onRequest((req, res) => {
        const visitorId = req.query.visitorId;
        const pledgeId = req.query.pledgeId;
        const talentId = req.query.talentId;
        var appearanceId = req.query.appearanceId;
        
        if (visitorId == talentId) {
            var err = new Error(`Self pledge error: ${visitorId}`);
            console.error(err);
            res.status(err.code || 500).send(err);
            return;
        }

        // load the talent 
        const queryTalent = admin.database().ref(`/talent/${pledge.talentId}`); 
        return queryTalent.once('value').then(function(talentSnap) {
            const talent = talentSnap.val();

            // load the pledge using data from talent
            const masterPledgeRef = admin.database().ref(`/pledges/master/${pledgeId}`); 
            var pledge = {
                id: pledgeId,
                created: admin.database.ServerValue.TIMESTAMP,
                talentId: talentId,
                talentName: talent.displayName,
                talentImageUrl: talent.imageUrl,
                visitorId: visitorId,
                visitorName: req.query.visitorName,
                visitorImageUrl: req.query.visitorImageUrl
            };
            masterPledgeRef.set(pledge)
            .then(function() {
                res.status(200).send(pledge);
            }).catch(function(err){
                console.error(err);
                res.status(err.code || 500).send(err);
            });        

        }).catch(function (err) {
            console.error(err);
            res.status(err.code || 500).send(err);
        });
    });
};