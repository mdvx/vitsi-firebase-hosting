const functions = require('firebase-functions');
const admin = require('firebase-admin');
//const notifications = require('./vitsi_notifications');

module.exports = function(exports) {
    exports.onUserUpdated = functions.database.ref('/users/{userId}')
    .onWrite(event => {
        const user = event.data.val();

        if (user.talentId != null) {
            const talentImageRef = admin.database().ref(`/talent/${user.talentId}/imageUrl`);

            // copy file referenced in user.uploadedImageUrl (or user.imageUrl) to /talent{talentId}/avatar.jpg 
            // update talent,imageUrl to point to new file

            console.log(`updating talent: ${user.talentId}`);

            return talentImageRef.set(user.uploadedImageUrl ? user.uploadedImageUrl : user.imageUrl);
        } else {
            console.log("update skipped - not talent");
            return false;
        }
    });
};