const functions = require('firebase-functions');
const admin = require('firebase-admin');

module.exports = function(exports) {
    exports.talentList = functions.https.onRequest(talentList);
    exports.talentDetails = functions.https.onRequest(talentDetails);
}
/**
 * request params
 *   talentId
 */
function talentDetails(req, res) {
    const talentId = req.query.talentId;
    if (talentId == null) {
        log.error(req);
        res.status(500).send("missing params");
        return;
    }
    // console.log("talentId:", talentId);
    var ref = admin.database().ref(`/talent/${talentId}`); 
    ref.once('value').then(function(snap) {
        res.status(200).send(snap);
    }).catch(function(err) {
        console.error(err.message);
        res.status(err.code || 500).send(err.message);
    });
}
/**
 * request params
 *   talentId
 */
function talentList(req, res) {
    var ref = admin.database().ref(`/talent/`); 
    ref.once('value').then(function(snap) {
        res.status(200).send(snap);
    }).catch(function(err) {
        console.error(err.message);
        res.status(err.code || 500).send(err.message);
    });
}
