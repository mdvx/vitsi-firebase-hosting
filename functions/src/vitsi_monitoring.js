const functions = require('firebase-functions');
const admin = require('firebase-admin');
const wrap_tokbox = require('./vitsi_tokbox');

module.exports = function(exports) {
    /**
     * Monitors HTTPS requests from tokbox for sessions and archives, this will allow me to move the creating of archive records
     * from the android app, to this cloud function
     * Session Monitoring = https://visit-770e8.firebaseapp.com/monitoring.html
     * OpenTok https://tokbox.com/developer/guides/session-monitoring/
     * triggerUrl https://us-central1-visit-770e8.cloudfunctions.net/onMonitoring
     */
    exports.onSessionMonitoring = functions.https.onRequest((req, res) => {
        //const callSnap = event.data.current;
        //const callData = callSnap.val();
        //console.log(req.body);
        admin.database().ref(`/monitoring/sessions/${req.body.sessionId}`).set(req.body);

        // if (req.body.connection) {
        //     var str = req.body.connection.data;
        //     var data = JSON.parse(str);
        //     admin.database().ref(`/monitoring/appearances/${req.body.sessionId}/${data.appearanceId}`).set(req.body.timestamp);
        // }
        
        //const formattedDate = moment().format(format);
        //console.log('OK', formattedDate);
        res.status(200).send("OK");
    });
    exports.onArchiveMonitoring = functions.https.onRequest((req, res) => {
        //const callSnap = event.data.current;
        //const callData = callSnap.val();
        //console.log(req.body);
        admin.database().ref(`/monitoring/archives/${req.body.id}`).set(req.body);

        //const formattedDate = moment().format(format);
        //console.log('OK', formattedDate);
        res.status(200).send("OK");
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
        wrap_tokbox.listArchives((err,archives,count) => {
            if (err) {
                res.status(err.code || 500).send(err);
            } else {
                res.status(200).send(archives);
            }
        });
    });
}