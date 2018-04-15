const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');

module.exports = function(exports) {
    /**
     * request params
     *   talentId
     *   userId
     */
    exports.talentLike = functions.https.onRequest((req, res) => {
        // console.log(req.query.talentId);
        // console.log(req.query.userId);
        
        const talentId = req.query.talentId;
        const userId = req.query.userId;

        if (talentId == null || userId == null) {
            console.error(req);
            return res.status(500).send(`missing request query params: ${req.query}`);
        }
        else if (talentId == userId) {
            return res.status(500).send("Seriously, are you really liking yourself?");
        }

        // console.log("talentId:", talentId);
        var ref = admin.database().ref(`/talent/${talentId}/likes`); 
        ref.transaction(function(currentLikes) {
            return (currentLikes || 0) + 1;
        }).then(function() {
            res.status(200).send("OK");
        }).catch(function(err) {
            console.error(err.message);
            res.status(err.code || 500).send(err.message);
        });
    });
    /**
     * request params
     *   talentId
     *   userId
     */
    exports.talentFavorite = functions.https.onRequest((req, res) => {
        const talentId = req.query.talentId;
        const userId = req.query.userId;
        if (talentId == null || userId == null) {
            console.error(req);
            return res.status(500).send(`missing request query params: ${req.query}`);
        }
        var ref = admin.database().ref(`/users/${userId}/favorites/${talentId}`); 
        ref.set(admin.database.ServerValue.TIMESTAMP, function(current) {
            return res.status(200).send("OK");
        }).catch(function(err) {
            console.error(err);
            return res.status(err.code || 500).send(err);
        });
    });
    exports.talentUnFavorite = functions.https.onRequest((req, res) => {
        const talentId = req.query.talentId;
        const userId = req.query.userId;
        if (talentId == null || userId == null) {
            console.error(req);
            return res.status(500).send(`missing request query params: ${req.query}`);
        }
        var ref = admin.database().ref(`/users/${userId}/favorites/${talentId}`); 
        ref.remove()
            .then(function() {
                return res.status(200).send("OK");
            }).catch(function(err) {
                console.error(err);
                return res.status(err.code || 500).send(err);
            });
    });
};
