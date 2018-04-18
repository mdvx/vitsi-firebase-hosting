const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) { 
    exports.pledgeOnCreated = functions.database.ref('/pledges/master/{pledgeId}')
        .onCreate(event => {
            const pledge = event.data.val();

            if (pledge.visitorId == pledge.talentId) {
                console.error(new Error(`Self pledge error: ${pledge.visitorId}`));
                return false;
            }

            admin.database().ref(`/pledges/talent/${pledge.visitorId}/${pledge.talentId}`).set(true); 
            admin.database().ref(`/pledges/visitor/${pledge.talentId}/${pledge.visitorId}`).set(true); 

            //console.log(payload);
            const query = admin.database().ref(`/users/${pledge.talentId}`); 
            
            return query.once('value').then(function(talentSnap) {
                const talent = talentSnap.val();

                var pledgeRef = admin.database().ref(`/pledges/master/${event.params.pledgeId}`);
                pledgeRef.child("talentName").set(talent.name);
                pledgeRef.child("talentImageUrl").set(talent.imageUrl);
    
                const payload = {
                    data: { 
                        action: "visitor_pledged_notif",  
                        pledgeId: event.params.pledgeId
                    },
                    notification: {
                        title: "Vitsi Pledge",
                        body: `Hi ${talent.name}, you have received a new pledge`,
                        tag: "pledges",    // on android, replaces existing notifications
                    }
                };
                //console.log(payload);
                
                var options = { 
                    priority: "medium",
                    // timeToLive: 300  // seconds
                };
                
                return admin.messaging().sendToDevice( talent.firebaseIdToken, payload, options)      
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
        
        const masterPledgeRef = admin.database().ref(`/pledges/master/${pledgeId}`); 

        var pledge = {
            id: pledgeId,
            created: admin.database.ServerValue.TIMESTAMP,
            talentId: talentId,
            talentName: req.query.talentName,
            talentImageUrl: req.query.talentImageUrl,
            visitorId: visitorId,
            visitorName: req.query.visitorName,
            visitorImageUrl: req.query.visitorImageUrl
        };

        if (pledge.visitorId == pledge.talentId) {
            console.error(new Error(`Self pledge error: ${pledge.visitorId}`));
            res.status(err.code || 500).send(err);
            return;
        }

        // const talentPledgeRef = admin.database().ref(`/pledges/talent/${talentId}/${pledgeId}`); 
        // const visitorPledgeRef = admin.database().ref(`/pledges/visitor/${visitorId}/${pledgeId}`); 
        // talentPledgeRef.set(true);
        // visitorPledgeRef.set(true);
        masterPledgeRef.set(pledge)
            .then(function() {
                res.status(200).send(pledge);
            }).catch(function(err){
                console.error(err);
                res.status(err.code || 500).send(err);
            });        
    });
};