const functions = require('firebase-functions');
const admin = require('firebase-admin');
const notifications = require('./vitsi_notifications');
//const wrap_tokbox = require('./vitsi_tokbox');
module.exports = function(exports) {
    /**
    * Function to delete appearances that are old - NOT USED
    */
    exports.deleteOldAppearances =event => {
        var ref = event.data.ref.parent; // reference to the items
        var now = Date.now();
        var cutoff = now - 1 * 60 * 60 * 1000;
        var oldItemsQuery = ref.orderByChild('created').endAt(cutoff);
        return oldItemsQuery.once('value', function(snapshot) {
            // create a map with all children that need to be removed
            var updates = {};
            snapshot.forEach(function(child) {
                updates[child.key] = null;
            });
            // execute all updates in one go and return the result to end the function
            return ref.update(updates);
        });
    };
};