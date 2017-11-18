const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./visit_notifications');
const wrap_tokbox = require('./visit_tokbox');

module.exports = function(exports) {
    /**
     * request params
     *   talentId
     *   userId
     */
    exports.likeTalent = functions.https.onRequest((req, res) => {
        const talentId = req.query.talentId;
        const userId = req.query.userId;
        if (talentId == null || userId == null) {
            log.error(req);
            res.status(500).send("missing params");
            return;
        }
        console.log("talentId:", appearanceId);
        var ref = admin.database().ref(`/talent/${talentId}/likes`); 
        ref.transaction(function(currentLikes) {
            return (currentLikes || 0) + 1;
        });
        
        res.status(200).send("OK");
    });
    /**
     * request params
     *   talentId
     *   userId
     */
    exports.favTalent = functions.https.onRequest((req, res) => {
        const talentId = req.query.talentId;
        const userId = req.query.userId;
        if (talentId == null || userId == null) {
            log.error(req);
            res.status(500).send("missing params");
            return;
        }
        var ref = admin.database().ref(`/users/${userId}/favorites/${talentId}`); 
        ref.transaction(function(currentLikes) {
            return true;
        });
        
        res.status(200).send("OK");
    });
    exports.favTalent = functions.https.onRequest((req, res) => {
        const talentId = req.query.talentId;
        const userId = req.query.userId;
        if (talentId == null || userId == null) {
            log.error(req);
            res.status(500).send("missing params");
            return;
        }
        var ref = admin.database().ref(`/users/${userId}/favorites/${talentId}`); 
        ref.transaction(function(currentLikes) {
            return true;
        });
        
        res.status(200).send("OK");
    });
    exports.unFavTalent = functions.https.onRequest((req, res) => {
        const talentId = req.query.talentId;
        const userId = req.query.userId;
        if (talentId == null || userId == null) {
            log.error(req);
            res.status(500).send("missing params");
            return;
        }
        var ref = admin.database().ref(`/users/${userId}/favorites/${talentId}`); 
        ref.remove();
        
        res.status(200).send("OK");
    });
}