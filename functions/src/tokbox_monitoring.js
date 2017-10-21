const functions = require('firebase-functions');
const admin = require('firebase-admin');


module.exports = function(exports) {
    /**
     * Monitors HTTPS requests from tokbox for sessions and archives, this will allow me to move the creating of archive records
     * from the android app, to this cloud function
     * Session Monitoring = https://visit-770e8.firebaseapp.com/monitoring.html
     * OpenTok https://tokbox.com/developer/guides/session-monitoring/
     * triggerUrl https://us-central1-visit-770e8.cloudfunctions.net/onMonitoring
     */
    exports.onMonitoring = functions.https.onRequest((req, res) => {
        //const callSnap = event.data.current;
        //const callData = callSnap.val();
        //console.log(req.body);
        admin.database().ref(`/sessions/tokbox/${req.body.sessionId}`).set(req.body);

        //const formattedDate = moment().format(format);
        //console.log('OK', formattedDate);
        res.status(200).send("OK");
    });
}