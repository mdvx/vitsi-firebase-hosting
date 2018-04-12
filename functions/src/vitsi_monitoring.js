const functions = require('firebase-functions');
const admin = require('firebase-admin');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) {
    /**
     * Monitors HTTPS requests from tokbox for sessions and archives, this will allow me to move the creating of archive records
     * from the android app, to this cloud function
     * Session Monitoring = https://visit-770e8.firebaseapp.com/monitoring.html
     * OpenTok https://tokbox.com/developer/guides/session-monitoring/
     * triggerUrl https://us-central1-visit-770e8.cloudfunctions.net/onSessionMonitoring
     */
    exports.onSessionMonitoring = functions.https.onRequest((req, res) => {
        res.status(200).send("OK");
        //console.log(req.body);
        var sessionId = req.body.sessionId;
        //admin.database().ref(`/monitoring/sessions/${sessionId}/${req.body.timestamp}`).set(req.body);

        var event = req.body.event;

        if (req.body.connection) {
            var str = req.body.connection.data;
            try {
                var data = JSON.parse(str);
                // data.timestamp = req.body.timestamp;
                // data.req = req;
                admin.database().ref(`/appearances/sessions/${sessionId}`).set(data);
            } catch (e) {
                console.error(e);      
            }
        }
        
        //const formattedDate = moment().format(format);
        //console.log('OK', formattedDate);
    });
    exports.onArchiveMonitoring = functions.https.onRequest((req, res) => {
        //console.log(req.body);
        res.status(200).send("OK");
        var archiveId = req.body.id;
        var sessionId = req.body.sessionId;
        var status = req.body.status;

        //admin.database().ref(`/monitoring/archives/${archiveId}/${req.body.updatedAt}`).set(req.body);

        if (status == "uploaded") {
            admin.database().ref(`/appearances/sessions/${sessionId}`).once('value')  // the session has the appearanceId
                .then(function(snap) {
                    if (snap.exists()) {
                        var appearanceId = snap.val().appearanceId;
                        admin.database().ref(`/appearances/master/${appearanceId}/archives`).child(archiveId).set(req.body);
                        admin.database().ref(`/appearances/master/${appearanceId}/archiveId`).set(archiveId);
                        admin.database().ref(`/appearances/master/${appearanceId}/duration`).set(req.body.duration);

                        // technically, we can now delete /appearances/sessions/${sessionId}
                    } else {
                        console.error(new Error("appearanceId missing"));
                    }
                })
                .catch(function(err) {
                    console.error(err); 
                });
        }
    });


    // TODO: this wide open - add security
    exports.getArchive = functions.https.onRequest((req, res) => {
        wrap_tokbox.getArchive(req.query.archiveId, (err,archive) => {
            if (err) {
                res.status(err.code || 500).send(err);
            } else {
                res.status(200).send(archive);
            }
        });
    });    
    exports.stopArchive = functions.https.onRequest((req, res) => {
        wrap_tokbox.stopArchive(req.query.archiveId, (err,archive) => {
            if (err) {
                res.status(err.code || 500).send(err);
            } else {
                res.status(200).send(archive);
            }
        });
    });
    exports.startArchive = functions.https.onRequest((req, res) => {
        wrap_tokbox.startArchive(req.query.sessionId, (err,archive) => {
            if (err) {
                res.status(err.code || 500).send(err);
            } else {
                res.status(200).send(archive);
            }
        });
    });    
    exports.listArchives = functions.https.onRequest((req, res) => {
        wrap_tokbox.listArchives(req.query.sessionId,(err,archives,count) => {
            if (err) {
                res.status(err.code || 500).send(err);
            } else {
                res.status(200).send(archives);
            }
        });
    });
};