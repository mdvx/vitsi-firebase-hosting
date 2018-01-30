const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) {
    exports.onPledgeCreated = functions.database.ref('/pledges/master/{pledgeId}')
        .onCreate(event => {
            const pledge = event.data.val();

            admin.database().ref(`/pledges/talent/${pledge.visitorId}/${pledge.talentId}`).set(true); 
            admin.database().ref(`/pledges/visitor/${pledge.talentId}/${pledge.visitorId}`).set(true); 

            //console.log(payload);
            const query = admin.database().ref(`/users/${pledge.talentId}`); 
            
            return query.once('value').then(function(talentSnap) {
                const talent = talentSnap.val();

                var pledgeRef = admin.database().ref(`/pledges/master/${event.params.pledgeId}`);
                pledgeRef.child("talentDisplayName").set(talent.name);
                pledgeRef.child("talentImageUrl").set(talent.imageUrl);
    
                const payload = {
                    data: { 
                        action: "visitor_pledged_notif",  
                        pledgeId: event.params.pledgeId
                    },
                    notification: {
                        title: "Vitsi Pledge",
                        body: `Hi ${talent.name}, you have recieved a new pledge`,
                        tag: "pledges",    // on android, replaces existing notifications
                    }
                };
                //console.log(payload);
                
                var options = { 
                    //priority: "high",
                    timeToLive: 300  // seconds
                };
                
                return admin.messaging().sendToDevice( talent.firebaseIdToken, payload, options)      
                    .then(function (response) {
                        console.log("Successfully sent message:", response);
                    })
                    .catch(function (err) {
                        console.error("Error sending message:", err);
                    });
            }).catch(function(err) {
                console.error(err.message);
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
    // exports.createPledge = functions.https.onRequest((req, res) => {
    //     const visitorId = req.query.visitorId;
    //     const pledgeId = req.query.pledgeId;
    //     const talentId = req.query.talentId;
    //     var appearanceId = req.query.appearanceId;
        
    //     const masterPledgeRef = admin.database().ref(`/pledges/master/${pledgeId}`); 

    //     var pledge = {
    //         id: pledgeId,
    //         created: admin.database.ServerValue.TIMESTAMP,
    //         talentId: talentId,
    //         talentName: req.query.talentName,
    //         talentImageUrl: req.query.talentImageUrl,
    //         visitorId: visitorId,
    //         visitorName: req.query.visitorName,
    //         visitorImageUrl: req.query.visitorImageUrl
    //     };

    //     // const talentPledgeRef = admin.database().ref(`/pledges/talent/${talentId}/${pledgeId}`); 
    //     // const visitorPledgeRef = admin.database().ref(`/pledges/visitor/${visitorId}/${pledgeId}`); 
    //     // talentPledgeRef.set(true);
    //     // visitorPledgeRef.set(true);
    //     masterPledgeRef.set(pledge)
    //         .then(function() {
    //             res.status(200).send(pledge);
    //         }).catch(function(err){
    //             console.error(err);
    //             res.status(err.code || 500).send(err);
    //         });        

    //     // if (appearanceId) {
    //     //     const appearancePledgeRef = admin.database().ref(`/appearances/master/${appearanceId}/pledges/${pledgeId}`); 
    //     //     var pledge = {
    //     //         id: pledgeId,
    //     //         created: admin.database.ServerValue.TIMESTAMP,
    //     //         talentId: talentId,
    //     //         appearanceId: appearanceId,
    //     //         visitorId: userId,
    //     //         visitorName: req.query.visitorName,
    //     //         visitorImageUrl: req.query.visitorImageUrl
    //     //         // talentId: talentId,
    //     //         // talentDisplayName: req.query.talentName,
    //     //         // talentImageUrl: req.query.talentImageUrl
    //     //     };

    //     //     appearancePledgeRef.set(pledge)
    //     //         .then(function() {
    //     //             res.status(200).send(pledge);
    //     //         }).catch(function(err){
    //     //             console.error(err);
    //     //             res.status(err.code || 500).send(err);
    //     //         });

    //     //     talentPledgeRef.set(pledge).catch(function(err){
    //     //         console.error(err);
    //     //         res.status(200).send(err);
    //     //     });;
        
    //     // } else {
    //     //     const qTalent = admin.database().ref(`/talent/${talentId}`); 
            
    //     //     return qTalent.once('value').then(function(snap) {
    //     //         var talent = snap.val();
                
    //     //         appearanceId = talent.nextAppearanceId;

    //     //         var pledge = {
    //     //             id: pledgeId,
    //     //             created: admin.database.ServerValue.TIMESTAMP,
    //     //             appearanceId: appearanceId,
    //     //             talentId: talentId,
    //     //             visitorId: userId,
    //     //             visitorName: req.query.visitorName,
    //     //             visitorImageUrl: req.query.visitorImageUrl
    //     //             // talentDisplayName: talent.name,
    //     //             // talentImageUrl: talent.imageUrl
    //     //         };
    
    //     //         if (talent.nextAppearanceId) {
    //     //             const appearancePledgeRef = admin.database().ref(`/appearances/master/${appearanceId}/pledges/${pledgeId}`); 
    //     //             appearancePledgeRef.set(pledge)
    //     //                 .then(function() {
    //     //                     res.status(200).send(pledge);
    //     //                 })
    //     //                 .catch(function(err){
    //     //                     console.error(err);
    //     //                     res.status(err.code || 500).send(err);
    //     //                 });
    //     //         }
    //     //         talentPledgeRef.set(pledge)
    //     //         .catch(function(err) {
    //     //             console.error(err);
    //     //             res.status(err.code || 500).send(err);
    //     //         });
    //     //     }).catch(function(err) {
    //     //         console.error(err);
    //     //         res.status(err.code || 500).send(err);
    //     //     });
    //     // }
    // });
}