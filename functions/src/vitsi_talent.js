const functions = require('firebase-functions');
const admin = require('firebase-admin');
//const notifications = require('./vitsi_notifications');

module.exports = function(exports) {
    exports.onUserUpdated = functions.database.ref('/users/{userId}')
    .onWrite(event => {
        const user = event.data.val();

        if (user.talentId != null) {
            const talentRef = admin.database().ref(`/talent/${user.talentId}`);

            console.log(`updating talent: ${user.talentId}`);

            talentRef.child("imageUrl").set(user.uploadedImageUrl ? user.uploadedImageUrl : user.imageUrl);
        } else {
            console.log("update skipped - not talent");
        }
        return true;
    });
};