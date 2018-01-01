const functions = require('firebase-functions');
const admin = require('firebase-admin');

module.exports = function(exports) {
    exports.talentList = functions.https.onRequest(talentListFunc);
    exports.talentDetails = functions.https.onRequest(talentDetailsFunc);
}
/**
 * request params
 *   talentId
 */
function talentDetailsFunc(req, res) {
    const talentId = req.query.talentId;
    if (talentId == null) {
        log.error(req);
        res.status(500).send("missing params");
        return;
    }
    // console.log("talentId:", talentId);
    var ref = admin.database().ref(`/talent/${talentId}`); 
    ref.once('value').then(function(snap) {
        res.status(200).send(snap.val());
    }).catch(function(err) {
        console.error(err.message);
        res.status(err.code || 500).send(err);
    });
}
/**
 * request params
 *   talentId
 */
function talentListFunc(req, res) {
    var ref = admin.database().ref(`/talent/`); 
    ref.once('value').then(function(snap) {
        res.status(200).send(snap.val());
    }).catch(function(err) {
        console.error(err.message);
        res.status(err.code || 500).send(err);
    });
}
